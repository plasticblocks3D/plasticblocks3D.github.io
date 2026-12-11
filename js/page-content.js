/* Public page-content renderer. Original HTML and JSON-LD remain the fallback. */

const FOUNDER_DEFAULTS = {
    founder_public_name: "Joshua Brown",
    founder_title: "Founder & Owner",
    founder_bio: "Joshua Brown is the founder and owner of PlasticBlocks3D. He works on custom CAD design, practical problem-solving, prototyping, and 3D printing, with a focus on turning ideas and replacement-part needs into useful physical objects.",
    founder_image_alt: "Portrait of Joshua Brown, founder and owner of PlasticBlocks3D."
};

const FOUNDER_PROFILE_URL_FIELDS = new Set([
    "founder_linkedin_url",
    "founder_github_url",
    "founder_instagram_url",
    "founder_other_profile_url"
]);

document.addEventListener("DOMContentLoaded", loadEditablePageContent);

async function loadEditablePageContent() {
    const pageKey = document.body?.dataset.pageKey;
    if (!pageKey || typeof supabaseClient === "undefined") return;

    try {
        const pageKeys = new Set([pageKey, "global"]);
        // Founder profile values live under About and also power homepage JSON-LD.
        if (pageKey === "home" || pageKey === "about") pageKeys.add("about");

        const { data, error } = await supabaseClient
            .from("site_page_content")
            .select("page_key,field_key,field_value,field_type")
            .in("page_key", Array.from(pageKeys));

        if (error) {
            console.warn("Editable page content is not available yet:", error.message);
            return;
        }

        (data || []).forEach(applyPageContentRecord);
        if (pageKey === "home" || pageKey === "about") {
            updateFounderStructuredData(data || []);
            updateFounderProfileLinks(data || []);
        }
    } catch (error) {
        console.warn("Could not load editable page content:", error);
    }
}

function applyPageContentRecord(record) {
    if (!record || typeof record.field_value !== "string") return;

    // This field is rendered as labelled anchor elements below, not as page text.
    if (record.field_key === "founder_profile_links") return;

    if (record.field_key === "seo_description") {
        const description = record.field_value.trim();
        if (!description) return;
        const metaTargets = [
            ['meta[name="description"]', "description"],
            ['meta[property="og:description"]', "og:description"],
            ['meta[name="twitter:description"]', "twitter:description"]
        ];
        metaTargets.forEach(([selector, key]) => {
            let meta = document.head.querySelector(selector);
            if (!meta) {
                meta = document.createElement("meta");
                if (key.startsWith("og:")) meta.setAttribute("property", key);
                else meta.setAttribute("name", key);
                document.head.appendChild(meta);
            }
            meta.setAttribute("content", description);
        });
        return;
    }

    if (record.field_type === "image") {
        const safeUrl = getSafePageImageUrl(record.field_value);
        if (!safeUrl) return;
        document.querySelectorAll("[data-page-image]").forEach(image => {
            if (image.dataset.pageImage === record.field_key && image instanceof HTMLImageElement) {
                image.src = safeUrl;
                image.hidden = false;
                const imageWrap = image.closest("[data-founder-image-wrap]");
                if (imageWrap) imageWrap.hidden = false;
            }
        });
        return;
    }

    if (FOUNDER_PROFILE_URL_FIELDS.has(record.field_key)) {
        document.querySelectorAll("[data-founder-url-key]").forEach(link => {
            if (link.dataset.founderUrlKey !== record.field_key) return;
            const safeUrl = getSafeExternalProfileUrl(record.field_value);
            if (safeUrl) {
                link.href = safeUrl;
                link.hidden = false;
            } else {
                link.removeAttribute("href");
                link.hidden = true;
            }
        });
        return;
    }

    document.querySelectorAll("[data-site-content], [data-page-content]").forEach(element => {
        const key = element.dataset.siteContent || element.dataset.pageContent;
        if (key !== record.field_key) return;
        const attribute = element.dataset.pageContentAttribute;
        if (attribute) {
            const allowedAttributes = ["placeholder", "href", "alt", "title", "aria-label"];
            if (!allowedAttributes.includes(attribute)) return;
            const prefix = element.dataset.pageContentPrefix || "";
            element.setAttribute(attribute, `${prefix}${record.field_value}`);
            if (element.dataset.pageContent !== undefined && element.tagName !== "INPUT" && element.tagName !== "TEXTAREA") {
                element.textContent = record.field_value;
            }
            return;
        }
        element.textContent = record.field_value;
        if (record.field_value.includes("\n")) element.style.whiteSpace = "pre-line";
        else element.style.removeProperty("white-space");
        if (element.tagName === "TITLE") {
            document.title = record.field_value;
            document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(meta => {
                meta.setAttribute("content", record.field_value);
            });
        }
    });

    document.querySelectorAll("[data-page-image-alt]").forEach(image => {
        if (image.dataset.pageImageAlt === record.field_key) image.setAttribute("alt", record.field_value);
    });
}

function getFounderValues(records) {
    const values = { ...FOUNDER_DEFAULTS };
    (records || []).forEach(record => {
        if (record?.page_key === "about" && typeof record.field_value === "string" && record.field_key.startsWith("founder_")) {
            values[record.field_key] = record.field_value;
        }
    });
    return values;
}

function updateFounderStructuredData(records) {
    const values = getFounderValues(records);
    const personId = "https://plasticblocks3d.com/#founder";
    const organizationId = "https://plasticblocks3d.com/#organization";
    const sameAs = getFounderProfileLinks(records)
        .map(link => getSafeExternalProfileUrl(link.url))
        .filter(Boolean);
    const imageUrl = values.founder_image ? getSafePageImageUrl(values.founder_image) : null;

    const person = {
        "@type": "Person",
        "@id": personId,
        "name": values.founder_public_name || FOUNDER_DEFAULTS.founder_public_name,
        "jobTitle": values.founder_title || FOUNDER_DEFAULTS.founder_title,
        "description": values.founder_bio || FOUNDER_DEFAULTS.founder_bio,
        "url": "https://plasticblocks3d.com/pages/about.html",
        "worksFor": { "@id": organizationId },
        "mainEntityOfPage": "https://plasticblocks3d.com/pages/about.html"
    };
    if (imageUrl) person.image = imageUrl;
    if (sameAs.length) person.sameAs = sameAs;

    document.querySelectorAll('script[type="application/ld+json"][data-seo-schema="true"]').forEach(script => {
        try {
            const schema = JSON.parse(script.textContent);
            if (!Array.isArray(schema["@graph"])) return;
            const organization = schema["@graph"].find(node => node?.["@type"] === "Organization");
            if (organization) {
                organization.founder = { "@id": personId };
                organization.owner = { "@id": personId };
            }
            schema["@graph"] = schema["@graph"].filter(node => node?.["@id"] !== personId);
            schema["@graph"].push(person);
            script.textContent = JSON.stringify(schema);
        } catch (error) {
            console.warn("Could not update Organization structured data:", error);
        }
    });

    document.querySelectorAll('script[type="application/ld+json"][data-founder-schema="true"]').forEach(script => {
        script.textContent = JSON.stringify({ "@context": "https://schema.org", ...person });
    });
}

function getFounderProfileLinks(records) {
    const rows = records || [];
    const dynamicRecord = rows.find(record =>
        record?.page_key === "about" && record.field_key === "founder_profile_links"
    );

    // A saved list (including an empty list) takes precedence over legacy fixed fields.
    if (dynamicRecord) {
        try {
            const parsed = JSON.parse(dynamicRecord.field_value || "[]");
            if (!Array.isArray(parsed)) return [];
            return parsed.map(item => ({
                label: String(item?.label || "").trim(),
                url: String(item?.url || "").trim()
            })).filter(item => item.label && getSafeExternalProfileUrl(item.url));
        } catch (error) {
            console.warn("Could not parse founder profile links:", error);
            return [];
        }
    }

    // Backward compatibility for fixed profile fields saved by the previous editor.
    const values = getFounderValues(rows);
    return [
        { label: "LinkedIn", url: values.founder_linkedin_url },
        { label: "GitHub", url: values.founder_github_url },
        { label: "Instagram", url: values.founder_instagram_url },
        { label: values.founder_other_profile_label || "Other profile", url: values.founder_other_profile_url }
    ].filter(item => item.url && getSafeExternalProfileUrl(item.url));
}

function updateFounderProfileLinks(records) {
    const linksContainer = document.querySelector("[data-founder-profile-links]");
    if (!linksContainer) return;

    linksContainer.replaceChildren();
    const links = getFounderProfileLinks(records);

    links.forEach(item => {
        const safeUrl = getSafeExternalProfileUrl(item.url);
        if (!safeUrl) return;

        const anchor = document.createElement("a");
        anchor.href = safeUrl;
        anchor.textContent = item.label;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        linksContainer.appendChild(anchor);
    });

    linksContainer.hidden = linksContainer.childElementCount === 0;
}

function getSafeExternalProfileUrl(value) {
    const trimmed = String(value || "").trim();
    if (!trimmed) return null;
    const candidate = /^https:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
        const url = new URL(candidate);
        if (url.protocol !== "https:" || !url.hostname || !url.hostname.includes(".")) return null;
        return url.href;
    } catch {
        return null;
    }
}

function getSafePageImageUrl(value) {
    try {
        const url = new URL(value, window.location.origin);
        if (url.protocol !== "https:" && url.origin !== window.location.origin) return null;
        if (url.protocol !== "https:" && url.protocol !== "http:") return null;
        return url.href;
    } catch {
        return null;
    }
}
