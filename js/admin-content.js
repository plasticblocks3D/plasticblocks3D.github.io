/* ==========================================================
   PLASTICBLOCKS3D - WEBSITE CONTENT MANAGER
   Requires the public site-media Supabase storage bucket and
   the tables described in SUPABASE_SETUP.sql.
========================================================== */

const CONTENT_BUCKET = "site-media";
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

let aboutSections = [];
let workProjects = [];
let selectedAboutSection = null;
let selectedWorkProject = null;
let selectedPageSchema = null;
let pageEditorRecords = new Map();
let pageEditorSaving = false;


document.addEventListener("DOMContentLoaded", async () => {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
        window.location.href = "login.html";
        return;
    }

    // Keep the content editor restricted to explicitly authorized admins.
    const { data: isAdmin, error: adminError } = await supabaseClient.rpc("is_site_admin");
    if (adminError || isAdmin !== true) {
        console.error("This account is not authorized for the content manager:", adminError);
        alert("This account does not have administrator access. Add its Auth user ID to public.site_admins in Supabase.");
        window.location.href = "login.html";
        return;
    }

    setupContentTabs();
    setupContentButtons();
    setupAboutForm();
    setupWorkForm();
    setupPageEditors();

    await Promise.all([loadAboutSections(), loadWorkProjects()]);
});




/* ==========================================================
   PAGE EDITORS
   Saves page-specific text and image overrides to
   public.site_page_content. Static HTML remains the fallback.
========================================================== */

function setupPageEditors() {
    const schemas = window.PAGE_EDITOR_SCHEMAS || [];
    const list = document.getElementById("pageEditorList");
    const form = document.getElementById("pageEditorForm");
    if (!list || !form || !schemas.length) return;

    renderPageEditorList();
    form.addEventListener("submit", savePageEditor);
    document.getElementById("resetPageEditor").addEventListener("click", resetCurrentPageEditor);
}

function renderPageEditorList() {
    const list = document.getElementById("pageEditorList");
    list.replaceChildren();

    (window.PAGE_EDITOR_SCHEMAS || []).forEach(schema => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "content-record-button page-editor-nav-button";
        button.classList.toggle("selected", selectedPageSchema?.key === schema.key);

        const title = document.createElement("strong");
        title.textContent = schema.title;
        const description = document.createElement("span");
        description.textContent = schema.description;
        button.append(title, description);
        button.addEventListener("click", () => selectPageEditor(schema.key));
        list.appendChild(button);
    });
}

async function selectPageEditor(pageKey) {
    if (pageEditorSaving) return;
    const schema = (window.PAGE_EDITOR_SCHEMAS || []).find(item => item.key === pageKey);
    if (!schema) return;

    selectedPageSchema = schema;
    pageEditorRecords = new Map();
    document.getElementById("pageEditorTitle").textContent = schema.title;
    document.getElementById("pageEditorDescription").textContent = schema.description;
    document.getElementById("pageEditorPreview").href = schema.previewHref || "../index.html";
    document.getElementById("pageEditorPreview").hidden = false;
    document.getElementById("pageEditorForm").hidden = false;
    renderPageEditorList();
    renderPageEditorFields();
    setContentStatus(`Loading ${schema.title}…`);

    const { data, error } = await supabaseClient
        .from("site_page_content")
        .select("page_key,field_key,field_value,field_type")
        .eq("page_key", pageKey);

    // Ignore a slower response if the administrator has already selected another page.
    if (selectedPageSchema?.key !== pageKey) return;

    if (error) {
        console.error("Page content could not be loaded:", error);
        setContentStatus(`Page editor setup is not complete: ${error.message}. Run PAGE_EDITORS_SETUP.sql in the Supabase SQL Editor, then reload this page.`, "error");
        return;
    }

    (data || []).forEach(record => pageEditorRecords.set(record.field_key, record));
    renderPageEditorFields();
    setContentStatus(`${schema.title} is ready to edit.`, "success");
}

function renderPageEditorFields() {
    if (!selectedPageSchema) return;

    const container = document.getElementById("pageEditorFields");
    container.replaceChildren();
    let currentGroup = null;

    selectedPageSchema.fields.forEach(field => {
        if (field.group && field.group !== currentGroup) {
            currentGroup = field.group;
            const heading = document.createElement("h4");
            heading.className = "page-editor-group-heading";
            heading.textContent = currentGroup;
            container.appendChild(heading);
        }

        const record = pageEditorRecords.get(field.key);
        const value = record ? record.field_value : (field.default || "");
        const wrapper = document.createElement("div");
        wrapper.className = `page-editor-field${field.type === "image" ? " image-page-editor-field" : ""}`;

        const label = document.createElement("label");
        label.htmlFor = `pageField-${field.key}`;
        label.textContent = field.label;
        wrapper.appendChild(label);

        if (field.type === "link-list") {
            renderFounderProfileLinksEditor(wrapper, field, value);
        } else if (field.type === "image") {
            const preview = document.createElement("img");
            preview.className = "page-editor-image-preview";
            preview.alt = field.label;
            preview.src = value || field.default || "";
            preview.hidden = !preview.src;
            wrapper.appendChild(preview);

            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/png,image/jpeg,image/webp,image/gif";
            input.id = `pageField-${field.key}`;
            input.dataset.pageFieldKey = field.key;
            input.dataset.pageFieldType = "image";
            input.addEventListener("change", () => {
                const file = input.files?.[0];
                if (!file) return;
                preview.src = URL.createObjectURL(file);
                preview.hidden = false;
            });
            wrapper.appendChild(input);

            const hint = document.createElement("p");
            hint.className = "page-editor-hint";
            hint.textContent = record ? "A custom image is active. Upload a replacement or restore the original image." : (field.default ? "The original website image is currently in use." : "No image is currently published. Upload a portrait to add one to the public About page.");
            wrapper.appendChild(hint);
        } else {
            let input;
            if (field.type === "textarea") {
                input = document.createElement("textarea");
                input.rows = 4;
            } else {
                input = document.createElement("input");
                input.type = ["email", "url"].includes(field.type) ? field.type : "text";
            }
            input.id = `pageField-${field.key}`;
            input.value = value;
            input.dataset.pageFieldKey = field.key;
            input.dataset.pageFieldType = field.type || "text";
            wrapper.appendChild(input);
        }

        const actions = document.createElement("div");
        actions.className = "page-editor-field-actions";
        const restore = document.createElement("button");
        restore.type = "button";
        restore.className = "small-action-button";
        restore.textContent = field.type === "image"
            ? "Restore original image"
            : field.type === "link-list"
                ? "Restore original links"
                : "Use original text";
        restore.addEventListener("click", () => restorePageEditorField(field));
        actions.appendChild(restore);
        wrapper.appendChild(actions);
        container.appendChild(wrapper);
    });
}

function parseFounderProfileLinks(value) {
    if (Array.isArray(value)) return value;
    try {
        const parsed = JSON.parse(String(value || "[]"));
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function getLegacyFounderProfileLinks() {
    const legacyFields = [
        ["founder_linkedin_url", "LinkedIn"],
        ["founder_github_url", "GitHub"],
        ["founder_instagram_url", "Instagram"]
    ];
    const links = legacyFields.map(([key, label]) => ({
        label,
        url: pageEditorRecords.get(key)?.field_value || ""
    }));

    const otherUrl = pageEditorRecords.get("founder_other_profile_url")?.field_value || "";
    if (otherUrl) {
        links.push({
            label: pageEditorRecords.get("founder_other_profile_label")?.field_value || "Other profile",
            url: otherUrl
        });
    }

    return links.filter(link => String(link.url || "").trim());
}

function renderFounderProfileLinksEditor(wrapper, field, storedValue) {
    const record = pageEditorRecords.get(field.key);
    const initialLinks = record
        ? parseFounderProfileLinks(storedValue)
        : getLegacyFounderProfileLinks();

    const manager = document.createElement("div");
    manager.className = "founder-links-manager";
    manager.dataset.pageFieldKey = field.key;
    manager.dataset.pageFieldType = "link-list";

    const rows = document.createElement("div");
    rows.className = "founder-links-rows";
    manager.appendChild(rows);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "small-action-button founder-link-add";
    addButton.textContent = "+ Add link";
    addButton.addEventListener("click", () => addFounderProfileLinkRow(rows, {}, true));
    manager.appendChild(addButton);

    const hint = document.createElement("p");
    hint.className = "page-editor-hint";
    hint.textContent = "Add as many public profiles, portfolios, or personal websites as you need. Each link needs a display label and an HTTPS URL. Blank links are ignored.";
    manager.appendChild(hint);

    initialLinks.forEach(link => addFounderProfileLinkRow(rows, link, false));
    wrapper.appendChild(manager);
}

function addFounderProfileLinkRow(container, link = {}, focusLabel = false) {
    const row = document.createElement("div");
    row.className = "founder-link-editor-row";

    const labelWrap = document.createElement("div");
    labelWrap.className = "founder-link-editor-control";
    const label = document.createElement("label");
    label.textContent = "Link label";
    const labelInput = document.createElement("input");
    labelInput.type = "text";
    labelInput.maxLength = 60;
    labelInput.placeholder = "e.g. LinkedIn, Portfolio, GitHub";
    labelInput.className = "founder-link-label-input";
    labelInput.value = String(link.label || "");
    labelInput.setAttribute("aria-label", "Public profile link label");
    labelWrap.append(label, labelInput);

    const urlWrap = document.createElement("div");
    urlWrap.className = "founder-link-editor-control";
    const urlLabel = document.createElement("label");
    urlLabel.textContent = "Link URL";
    const urlInput = document.createElement("input");
    urlInput.type = "url";
    urlInput.placeholder = "https://example.com/your-profile";
    urlInput.className = "founder-link-url-input";
    urlInput.value = String(link.url || "");
    urlInput.setAttribute("aria-label", "Public profile link URL");
    urlWrap.append(urlLabel, urlInput);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "small-action-button founder-link-remove";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", "Remove this profile link");
    removeButton.addEventListener("click", () => row.remove());

    row.append(labelWrap, urlWrap, removeButton);
    container.appendChild(row);
    if (focusLabel) labelInput.focus();
}

function serializeFounderProfileLinks(manager) {
    const rows = Array.from(manager.querySelectorAll(".founder-link-editor-row"));
    const links = [];

    rows.forEach((row, index) => {
        const labelInput = row.querySelector(".founder-link-label-input");
        const urlInput = row.querySelector(".founder-link-url-input");
        const label = String(labelInput?.value || "").trim();
        const rawUrl = String(urlInput?.value || "").trim();

        if (!label && !rawUrl) return;
        if (!label || !rawUrl) {
            throw new Error(`Profile link ${index + 1} needs both a label and a URL.`);
        }

        const candidate = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
        let parsed;
        try {
            parsed = new URL(candidate);
        } catch {
            throw new Error(`Profile link ${index + 1} has an invalid URL.`);
        }
        if (parsed.protocol !== "https:" || !parsed.hostname.includes(".")) {
            throw new Error(`Profile link ${index + 1} must use a valid HTTPS URL.`);
        }

        links.push({ label: label.slice(0, 60), url: parsed.href });
    });

    return JSON.stringify(links);
}

async function restorePageEditorField(field) {
    if (!selectedPageSchema || pageEditorSaving) return;
    const record = pageEditorRecords.get(field.key);

    if (field.type === "link-list") {
        if (record) {
            const { error } = await supabaseClient
                .from("site_page_content")
                .delete()
                .eq("page_key", selectedPageSchema.key)
                .eq("field_key", field.key);
            if (error) {
                setContentStatus(`Could not restore ${field.label}: ${error.message}`, "error");
                return;
            }
            pageEditorRecords.delete(field.key);
        }
        renderPageEditorFields();
        setContentStatus(`${field.label} restored. Existing legacy profile links, if any, are shown again.`, "success");
        return;
    }

    if (record) {
        const { error } = await supabaseClient
            .from("site_page_content")
            .delete()
            .eq("page_key", selectedPageSchema.key)
            .eq("field_key", field.key);
        if (error) {
            setContentStatus(`Could not restore ${field.label}: ${error.message}`, "error");
            return;
        }
        if (record.field_type === "image") await removeStorageObject(record.field_value, CONTENT_BUCKET);
        pageEditorRecords.delete(field.key);
    }

    const control = document.querySelector(`[data-page-field-key="${field.key}"]`);
    if (control) {
        if (field.type === "image") {
            control.value = "";
            const preview = control.parentElement.querySelector(".page-editor-image-preview");
            preview.src = field.default || "";
            preview.hidden = !preview.src;
            const hint = control.parentElement.querySelector(".page-editor-hint");
            if (hint) hint.textContent = "The original website image is currently in use.";
        } else {
            control.value = field.default || "";
        }
    }

    setContentStatus(`${field.label} restored to its original value.`, "success");
}

async function savePageEditor(event) {
    event.preventDefault();
    if (!selectedPageSchema) return;

    const schemaBeingSaved = selectedPageSchema;
    const button = document.getElementById("savePageEditor");
    pageEditorSaving = true;
    document.querySelectorAll(".page-editor-nav-button").forEach(nav => { nav.disabled = true; });
    document.querySelectorAll("#pageEditorFields input, #pageEditorFields textarea, #pageEditorFields button, #resetPageEditor").forEach(control => { control.disabled = true; });
    button.disabled = true;
    button.textContent = "Saving…";
    setContentStatus(`Saving ${schemaBeingSaved.title}…`);

    let savedCount = 0;
    try {
        for (const field of schemaBeingSaved.fields) {
            const control = Array.from(document.querySelectorAll("[data-page-field-key]"))
                .find(element => element.dataset.pageFieldKey === field.key);
            if (!control) continue;

            const oldRecord = pageEditorRecords.get(field.key);

            if (field.type === "link-list") {
                // Persist an explicit empty array too, so removing every link stays removed
                // instead of falling back to any older fixed LinkedIn/GitHub fields.
                const value = serializeFounderProfileLinks(control);
                const { data, error } = await supabaseClient
                    .from("site_page_content")
                    .upsert({
                        page_key: schemaBeingSaved.key,
                        field_key: field.key,
                        field_value: value,
                        field_type: "text",
                        updated_at: new Date().toISOString()
                    }, { onConflict: "page_key,field_key" })
                    .select("page_key,field_key,field_value,field_type")
                    .single();
                if (error) throw error;
                pageEditorRecords.set(field.key, data);

                // Remove the old fixed link fields now that the flexible list is authoritative.
                const legacyKeys = [
                    "founder_linkedin_url",
                    "founder_github_url",
                    "founder_instagram_url",
                    "founder_other_profile_label",
                    "founder_other_profile_url"
                ];
                const { error: legacyDeleteError } = await supabaseClient
                    .from("site_page_content")
                    .delete()
                    .eq("page_key", "about")
                    .in("field_key", legacyKeys);
                if (legacyDeleteError) throw legacyDeleteError;
                legacyKeys.forEach(key => pageEditorRecords.delete(key));
                savedCount++;
                continue;
            }

            if (field.type === "image") {
                const file = control.files?.[0];
                if (!file) continue;
                validateImage(file);
                const imageUrl = await uploadImage(file, `pages/${schemaBeingSaved.key}/${field.key}`);
                const { data, error } = await supabaseClient
                    .from("site_page_content")
                    .upsert({
                        page_key: schemaBeingSaved.key,
                        field_key: field.key,
                        field_value: imageUrl,
                        field_type: "image",
                        updated_at: new Date().toISOString()
                    }, { onConflict: "page_key,field_key" })
                    .select("page_key,field_key,field_value,field_type")
                    .single();
                if (error) {
                    await removeStorageObject(imageUrl, CONTENT_BUCKET);
                    throw error;
                }
                if (oldRecord?.field_type === "image" && oldRecord.field_value !== imageUrl) {
                    await removeStorageObject(oldRecord.field_value, CONTENT_BUCKET);
                }
                pageEditorRecords.set(field.key, data);
                control.value = "";
                savedCount++;
                continue;
            }

            const value = control.value;
            if (value === (field.default || "")) {
                if (oldRecord) {
                    const { error } = await supabaseClient
                        .from("site_page_content")
                        .delete()
                        .eq("page_key", schemaBeingSaved.key)
                        .eq("field_key", field.key);
                    if (error) throw error;
                    pageEditorRecords.delete(field.key);
                    savedCount++;
                }
                continue;
            }

            const { data, error } = await supabaseClient
                .from("site_page_content")
                .upsert({
                    page_key: schemaBeingSaved.key,
                    field_key: field.key,
                    field_value: value,
                    field_type: "text",
                    updated_at: new Date().toISOString()
                }, { onConflict: "page_key,field_key" })
                .select("page_key,field_key,field_value,field_type")
                .single();
            if (error) throw error;
            pageEditorRecords.set(field.key, data);
            savedCount++;
        }

        renderPageEditorFields();
        setContentStatus(savedCount ? `${schemaBeingSaved.title} saved. Refresh the public page to see the changes.` : "No changes to save.", "success");
    } catch (error) {
        console.error("Page editor save failed:", error);
        setContentStatus(`Some changes may have saved, but the page editor hit an error: ${error.message}. Reload this page to check the saved content.`, "error");
    } finally {
        pageEditorSaving = false;
        document.querySelectorAll(".page-editor-nav-button").forEach(nav => { nav.disabled = false; });
        document.querySelectorAll("#pageEditorFields input, #pageEditorFields textarea, #pageEditorFields button, #resetPageEditor").forEach(control => { control.disabled = false; });
        button.disabled = false;
        button.textContent = "Save Page Changes";
    }
}

async function resetCurrentPageEditor() {
    if (!selectedPageSchema || pageEditorSaving) return;
    const pageTitle = selectedPageSchema.title;
    const scopeMessage = selectedPageSchema.key === "global"
        ? "This restores shared header and footer content across every page."
        : `This restores all editable content on the ${pageTitle} to the original website defaults.`;
    if (!window.confirm(`${scopeMessage}\n\nContinue?`)) return;

    const records = Array.from(pageEditorRecords.values());
    const { error } = await supabaseClient
        .from("site_page_content")
        .delete()
        .eq("page_key", selectedPageSchema.key);
    if (error) {
        setContentStatus(`Could not restore this page: ${error.message}`, "error");
        return;
    }

    await Promise.all(records.filter(row => row.field_type === "image")
        .map(row => removeStorageObject(row.field_value, CONTENT_BUCKET)));
    pageEditorRecords.clear();
    renderPageEditorFields();
    setContentStatus(`${pageTitle} restored to its original content.`, "success");
}


function setContentStatus(message, kind = "info") {
    const status = document.getElementById("contentStatus");
    if (!status) return;

    status.textContent = message;
    status.className = `content-status ${kind}`;
    status.hidden = !message;
}


function setupContentTabs() {
    document.querySelectorAll(".content-tab").forEach(button => {
        button.addEventListener("click", () => {
            const tab = button.dataset.tab;

            document.querySelectorAll(".content-tab").forEach(item => {
                const active = item === button;
                item.classList.toggle("active", active);
                item.setAttribute("aria-selected", active ? "true" : "false");
            });

            document.querySelectorAll(".content-tab-panel").forEach(panel => {
                panel.hidden = panel.id !== `${tab}Tab`;
            });
            setContentStatus("");
        });
    });
}


function setupContentButtons() {
    document.getElementById("contentLogoutButton").addEventListener("click", async () => {
        await supabaseClient.auth.signOut();
        window.location.href = "login.html";
    });

    document.getElementById("newAboutButton").addEventListener("click", resetAboutForm);
    document.getElementById("cancelAboutEdit").addEventListener("click", resetAboutForm);
    document.getElementById("deleteAboutButton").addEventListener("click", deleteAboutSection);

    document.getElementById("newWorkButton").addEventListener("click", resetWorkForm);
    document.getElementById("cancelWorkEdit").addEventListener("click", resetWorkForm);
    document.getElementById("deleteWorkButton").addEventListener("click", deleteWorkProject);
    document.getElementById("uploadWorkPhotos").addEventListener("click", uploadWorkPhotos);

    document.getElementById("aboutImage").addEventListener("change", () => {
        previewSelectedFile("aboutImage", "aboutImagePreview");
        document.getElementById("removeAboutImage").checked = false;
    });

    document.getElementById("workCoverImage").addEventListener("change", () => {
        previewSelectedFile("workCoverImage", "workCoverPreview");
    });
}


function setupAboutForm() {
    document.getElementById("aboutForm").addEventListener("submit", async event => {
        event.preventDefault();
        setContentStatus("Saving About page section…");

        const title = document.getElementById("aboutTitle").value.trim();
        const content = document.getElementById("aboutContentText").value.trim();
        const sortOrder = Number(document.getElementById("aboutSortOrder").value || 0);
        const imageFile = document.getElementById("aboutImage").files[0];
        const removeImage = document.getElementById("removeAboutImage").checked;

        if (!title || !content) {
            setContentStatus("Please enter both a heading and some text.", "error");
            return;
        }

        let imageUrl = selectedAboutSection?.image_url || null;
        let previousImageUrl = imageUrl;

        try {
            if (imageFile) {
                validateImage(imageFile);
                imageUrl = await uploadImage(imageFile, "about");
            } else if (removeImage) {
                imageUrl = null;
            }

            const payload = {
                title,
                content,
                image_url: imageUrl,
                sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
                updated_at: new Date().toISOString()
            };

            let result;
            if (selectedAboutSection) {
                result = await supabaseClient
                    .from("about_sections")
                    .update(payload)
                    .eq("id", selectedAboutSection.id)
                    .select()
                    .single();
            } else {
                result = await supabaseClient
                    .from("about_sections")
                    .insert(payload)
                    .select()
                    .single();
            }

            if (result.error) throw result.error;

            if (previousImageUrl && previousImageUrl !== imageUrl) {
                await removeStorageObject(previousImageUrl, CONTENT_BUCKET);
            }

            setContentStatus("About page section saved.", "success");
            await loadAboutSections();
            selectAboutSection(result.data.id);
        } catch (error) {
            console.error("About section save failed:", error);
            setContentStatus(`Could not save this section: ${error.message}`, "error");
        }
    });
}


async function loadAboutSections() {
    const { data, error } = await supabaseClient
        .from("about_sections")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (error) {
        console.error("About sections could not be loaded:", error);
        document.getElementById("aboutSectionList").innerHTML =
            '<p class="content-empty">Could not load sections. Check the Supabase setup and admin permissions.</p>';
        setContentStatus(`About sections could not be loaded: ${error.message}`, "error");
        return;
    }

    aboutSections = data || [];
    renderAboutSectionList();
}


function renderAboutSectionList() {
    const list = document.getElementById("aboutSectionList");
    list.replaceChildren();

    if (!aboutSections.length) {
        const empty = document.createElement("p");
        empty.className = "content-empty";
        empty.textContent = "No sections yet. Use Add Section to create the first one.";
        list.appendChild(empty);
        return;
    }

    aboutSections.forEach(section => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "content-record-button";
        button.classList.toggle("selected", selectedAboutSection?.id === section.id);

        const title = document.createElement("strong");
        title.textContent = section.title;
        const excerpt = document.createElement("span");
        excerpt.textContent = (section.content || "").replace(/\s+/g, " ").slice(0, 100);

        button.append(title, excerpt);
        button.addEventListener("click", () => selectAboutSection(section.id));
        list.appendChild(button);
    });
}


function selectAboutSection(id) {
    selectedAboutSection = aboutSections.find(section => section.id === id) || null;
    if (!selectedAboutSection) return;

    document.getElementById("aboutEditorTitle").textContent = "Edit About Section";
    document.getElementById("aboutSectionId").value = selectedAboutSection.id;
    document.getElementById("aboutTitle").value = selectedAboutSection.title || "";
    document.getElementById("aboutContentText").value = selectedAboutSection.content || "";
    document.getElementById("aboutSortOrder").value = selectedAboutSection.sort_order ?? 0;
    document.getElementById("aboutImage").value = "";
    document.getElementById("removeAboutImage").checked = false;
    document.getElementById("deleteAboutButton").hidden = false;

    showImagePreview("aboutImagePreview", selectedAboutSection.image_url, "Current section image");
    renderAboutSectionList();
}


function resetAboutForm() {
    selectedAboutSection = null;
    document.getElementById("aboutForm").reset();
    document.getElementById("aboutSectionId").value = "";
    document.getElementById("aboutEditorTitle").textContent = "Add an About Section";
    document.getElementById("aboutSortOrder").value = aboutSections.length ? Math.max(...aboutSections.map(item => Number(item.sort_order) || 0)) + 1 : 0;
    document.getElementById("deleteAboutButton").hidden = true;
    document.getElementById("aboutImagePreview").replaceChildren();
    renderAboutSectionList();
}


async function deleteAboutSection() {
    if (!selectedAboutSection) return;
    if (!window.confirm(`Delete the About section “${selectedAboutSection.title}”?`)) return;

    const section = selectedAboutSection;
    const { error } = await supabaseClient.from("about_sections").delete().eq("id", section.id);
    if (error) {
        setContentStatus(`Could not delete section: ${error.message}`, "error");
        return;
    }

    if (section.image_url) await removeStorageObject(section.image_url, CONTENT_BUCKET);
    setContentStatus("About page section deleted.", "success");
    resetAboutForm();
    await loadAboutSections();
}


function setupWorkForm() {
    document.getElementById("workForm").addEventListener("submit", async event => {
        event.preventDefault();
        setContentStatus("Saving project…");

        const title = document.getElementById("workTitle").value.trim();
        if (!title) {
            setContentStatus("Please enter a project title.", "error");
            return;
        }

        const summary = document.getElementById("workSummary").value.trim();
        const description = document.getElementById("workDescription").value.trim();
        const sortOrder = Number(document.getElementById("workSortOrder").value || 0);
        const coverFile = document.getElementById("workCoverImage").files[0];
        const published = document.getElementById("workPublished").checked;

        try {
            let projectId = selectedWorkProject?.id || null;
            if (!projectId) projectId = crypto.randomUUID();

            let coverImageUrl = selectedWorkProject?.cover_image_url || null;
            const oldCoverUrl = coverImageUrl;
            if (coverFile) {
                validateImage(coverFile);
                coverImageUrl = await uploadImage(coverFile, `works/${projectId}/cover`);
            }

            const payload = {
                title,
                slug: slugify(title),
                summary,
                description,
                cover_image_url: coverImageUrl,
                published,
                sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
                updated_at: new Date().toISOString()
            };

            let result;
            if (selectedWorkProject) {
                result = await supabaseClient
                    .from("work_projects")
                    .update(payload)
                    .eq("id", projectId)
                    .select()
                    .single();
            } else {
                result = await supabaseClient
                    .from("work_projects")
                    .insert({ id: projectId, ...payload })
                    .select()
                    .single();
            }

            if (result.error) throw result.error;
            if (oldCoverUrl && oldCoverUrl !== coverImageUrl) {
                await removeStorageObject(oldCoverUrl, CONTENT_BUCKET);
            }

            setContentStatus("Project saved. You can now add photos below.", "success");
            await loadWorkProjects();
            selectWorkProject(result.data.id);
        } catch (error) {
            console.error("Project save failed:", error);
            const extra = error.code === "23505" ? " Another project is already using this page address; change the title slightly." : "";
            setContentStatus(`Could not save project: ${error.message}${extra}`, "error");
        }
    });
}


async function loadWorkProjects() {
    const { data, error } = await supabaseClient
        .from("work_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Work projects could not be loaded:", error);
        document.getElementById("workProjectList").innerHTML =
            '<p class="content-empty">Could not load projects. Check the Supabase setup and admin permissions.</p>';
        setContentStatus(`Projects could not be loaded: ${error.message}`, "error");
        return;
    }

    workProjects = data || [];
    renderWorkProjectList();
}


function renderWorkProjectList() {
    const list = document.getElementById("workProjectList");
    list.replaceChildren();

    if (!workProjects.length) {
        const empty = document.createElement("p");
        empty.className = "content-empty";
        empty.textContent = "No projects yet. Create one to add it to the Works / Gallery page.";
        list.appendChild(empty);
        return;
    }

    workProjects.forEach(project => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "content-record-button";
        button.classList.toggle("selected", selectedWorkProject?.id === project.id);

        const title = document.createElement("strong");
        title.textContent = project.title;
        const meta = document.createElement("span");
        meta.textContent = project.published ? "Published" : "Draft";
        meta.className = project.published ? "content-record-meta published" : "content-record-meta";
        button.append(title, meta);
        button.addEventListener("click", () => selectWorkProject(project.id));
        list.appendChild(button);
    });
}


async function selectWorkProject(id) {
    selectedWorkProject = workProjects.find(project => project.id === id) || null;
    if (!selectedWorkProject) return;

    document.getElementById("workEditorTitle").textContent = "Edit Project";
    document.getElementById("workProjectId").value = selectedWorkProject.id;
    document.getElementById("workTitle").value = selectedWorkProject.title || "";
    document.getElementById("workSummary").value = selectedWorkProject.summary || "";
    document.getElementById("workDescription").value = selectedWorkProject.description || "";
    document.getElementById("workSortOrder").value = selectedWorkProject.sort_order ?? 0;
    document.getElementById("workPublished").checked = selectedWorkProject.published !== false;
    document.getElementById("workCoverImage").value = "";
    document.getElementById("deleteWorkButton").hidden = false;
    document.getElementById("workPhotoManager").hidden = false;

    showImagePreview("workCoverPreview", selectedWorkProject.cover_image_url, "Current cover image");
    renderWorkProjectList();
    await loadWorkPhotos();
}


function resetWorkForm() {
    selectedWorkProject = null;
    document.getElementById("workForm").reset();
    document.getElementById("workProjectId").value = "";
    document.getElementById("workEditorTitle").textContent = "Create a Project";
    document.getElementById("workSortOrder").value = workProjects.length ? Math.max(...workProjects.map(item => Number(item.sort_order) || 0)) + 1 : 0;
    document.getElementById("workPublished").checked = true;
    document.getElementById("deleteWorkButton").hidden = true;
    document.getElementById("workCoverPreview").replaceChildren();
    document.getElementById("workPhotoManager").hidden = true;
    document.getElementById("workPhotoList").replaceChildren();
    document.getElementById("workPhotos").value = "";
    renderWorkProjectList();
}


async function loadWorkPhotos() {
    if (!selectedWorkProject) return;

    const list = document.getElementById("workPhotoList");
    list.replaceChildren();

    const { data, error } = await supabaseClient
        .from("work_images")
        .select("*")
        .eq("project_id", selectedWorkProject.id)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Project photos could not be loaded:", error);
        const message = document.createElement("p");
        message.className = "content-empty";
        message.textContent = `Could not load project photos: ${error.message}`;
        list.appendChild(message);
        return;
    }

    if (!data?.length) {
        const empty = document.createElement("p");
        empty.className = "content-empty";
        empty.textContent = "No extra photos yet. Choose images above and upload them to this project page.";
        list.appendChild(empty);
        return;
    }

    data.forEach(photo => {
        const card = document.createElement("div");
        card.className = "work-photo-card";

        const image = document.createElement("img");
        image.src = photo.image_url;
        image.alt = photo.alt_text || "Project photo";

        const caption = document.createElement("p");
        caption.textContent = photo.caption || photo.alt_text || "Project photo";

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "danger-button small-danger-button";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => deleteWorkPhoto(photo));

        card.append(image, caption, remove);
        list.appendChild(card);
    });
}


async function uploadWorkPhotos() {
    if (!selectedWorkProject) {
        setContentStatus("Save the project before uploading its photos.", "error");
        return;
    }

    const input = document.getElementById("workPhotos");
    const files = Array.from(input.files || []);
    if (!files.length) {
        setContentStatus("Choose at least one photo first.", "error");
        return;
    }

    const button = document.getElementById("uploadWorkPhotos");
    button.disabled = true;
    button.textContent = "Uploading…";

    try {
        const { count, error: countError } = await supabaseClient
            .from("work_images")
            .select("id", { count: "exact", head: true })
            .eq("project_id", selectedWorkProject.id);
        if (countError) throw countError;

        const newRows = [];
        for (let index = 0; index < files.length; index++) {
            const file = files[index];
            validateImage(file);
            const url = await uploadImage(file, `works/${selectedWorkProject.id}/gallery`);
            newRows.push({
                project_id: selectedWorkProject.id,
                image_url: url,
                alt_text: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
                caption: "",
                sort_order: (count || 0) + index
            });
        }

        const { error } = await supabaseClient.from("work_images").insert(newRows);
        if (error) {
            await Promise.all(newRows.map(row => removeStorageObject(row.image_url, CONTENT_BUCKET)));
            throw error;
        }

        input.value = "";
        setContentStatus(`${newRows.length} photo${newRows.length === 1 ? "" : "s"} added to this project.`, "success");
        await loadWorkPhotos();
    } catch (error) {
        console.error("Project photo upload failed:", error);
        setContentStatus(`Photo upload failed: ${error.message}`, "error");
    } finally {
        button.disabled = false;
        button.textContent = "Upload Selected Photos";
    }
}


async function deleteWorkPhoto(photo) {
    if (!window.confirm("Remove this photo from the project page?")) return;

    const { error } = await supabaseClient.from("work_images").delete().eq("id", photo.id);
    if (error) {
        setContentStatus(`Could not remove photo: ${error.message}`, "error");
        return;
    }

    await removeStorageObject(photo.image_url, CONTENT_BUCKET);
    setContentStatus("Project photo removed.", "success");
    await loadWorkPhotos();
}


async function deleteWorkProject() {
    if (!selectedWorkProject) return;
    if (!window.confirm(`Permanently delete “${selectedWorkProject.title}” and all of its project photos?`)) return;

    const project = selectedWorkProject;
    const { data: photos, error: photoError } = await supabaseClient
        .from("work_images")
        .select("image_url")
        .eq("project_id", project.id);

    if (photoError) {
        setContentStatus(`Could not check project photos: ${photoError.message}`, "error");
        return;
    }

    const { error } = await supabaseClient.from("work_projects").delete().eq("id", project.id);
    if (error) {
        setContentStatus(`Could not delete project: ${error.message}`, "error");
        return;
    }

    const imageUrls = (photos || []).map(photo => photo.image_url);
    if (project.cover_image_url) imageUrls.push(project.cover_image_url);
    await Promise.all(imageUrls.map(url => removeStorageObject(url, CONTENT_BUCKET)));

    selectedWorkProject = null;
    resetWorkForm();
    await loadWorkProjects();
    setContentStatus("Project and its photos deleted.", "success");
}


function validateImage(file) {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) throw new Error("Use a JPG, PNG, WebP, or GIF image.");
    if (file.size > MAX_IMAGE_SIZE) throw new Error("Each image must be 10 MB or smaller.");
}


async function uploadImage(file, folder) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const unique = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
    const path = `${folder}/${unique}-${safeName}`;

    const { error } = await supabaseClient.storage
        .from(CONTENT_BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });

    if (error) throw error;

    const { data } = supabaseClient.storage.from(CONTENT_BUCKET).getPublicUrl(path);
    return data.publicUrl;
}


async function removeStorageObject(publicUrl, bucket) {
    if (!publicUrl) return;

    try {
        const marker = `/storage/v1/object/public/${bucket}/`;
        const position = publicUrl.indexOf(marker);
        if (position === -1) return;

        const encodedPath = publicUrl.slice(position + marker.length).split("?")[0];
        const path = decodeURIComponent(encodedPath);
        const { error } = await supabaseClient.storage.from(bucket).remove([path]);
        if (error) console.warn("Storage cleanup warning:", error.message);
    } catch (error) {
        console.warn("Could not clean up an old image:", error);
    }
}


function previewSelectedFile(inputId, previewId) {
    const input = document.getElementById(inputId);
    const file = input.files?.[0];
    if (!file) return;

    try {
        validateImage(file);
    } catch (error) {
        setContentStatus(error.message, "error");
        input.value = "";
        return;
    }

    const preview = document.getElementById(previewId);
    preview.replaceChildren();
    const image = document.createElement("img");
    image.src = URL.createObjectURL(file);
    image.alt = "Selected image preview";
    preview.appendChild(image);
}


function showImagePreview(previewId, url, alt) {
    const preview = document.getElementById(previewId);
    preview.replaceChildren();
    if (!url) return;

    const image = document.createElement("img");
    image.src = url;
    image.alt = alt;
    preview.appendChild(image);
}


function slugify(value) {
    return value
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `project-${Date.now()}`;
}
