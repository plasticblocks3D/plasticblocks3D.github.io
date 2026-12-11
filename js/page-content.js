/* Public page-content renderer. The original HTML is always the fallback. */

document.addEventListener("DOMContentLoaded", loadEditablePageContent);

async function loadEditablePageContent() {
    const pageKey = document.body?.dataset.pageKey;
    if (!pageKey || typeof supabaseClient === "undefined") return;

    try {
        const { data, error } = await supabaseClient
            .from("site_page_content")
            .select("page_key,field_key,field_value,field_type")
            .in("page_key", [pageKey, "global"]);

        if (error) {
            // Before the page-editor migration is installed, the static HTML remains usable.
            console.warn("Editable page content is not available yet:", error.message);
            return;
        }

        (data || []).forEach(applyPageContentRecord);
    } catch (error) {
        console.warn("Could not load editable page content:", error);
    }
}

function applyPageContentRecord(record) {
    if (!record || typeof record.field_value !== "string") return;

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
        if (record.field_value.includes("\n")) {
            element.style.whiteSpace = "pre-line";
        } else {
            element.style.removeProperty("white-space");
        }

        if (element.tagName === "TITLE") {
            document.title = record.field_value;
            // Keep search/social previews consistent with the editable browser title.
            document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(meta => {
                meta.setAttribute("content", record.field_value);
            });
        }
    });

    // Image alternative text is stored as a regular text field for accessibility.
    document.querySelectorAll("[data-page-image-alt]").forEach(image => {
        if (image.dataset.pageImageAlt === record.field_key) {
            image.setAttribute("alt", record.field_value);
        }
    });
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
