/* Public project detail page for each Works / Gallery item. */

document.addEventListener("DOMContentLoaded", loadWorkDetail);

async function loadWorkDetail() {
    const container = document.getElementById("workDetailContent");
    if (!container) return;

    const slug = new URLSearchParams(window.location.search).get("slug");
    if (!slug) {
        showWorkError(container, "No project was selected.");
        return;
    }

    const { data: project, error } = await supabaseClient
        .from("work_projects")
        .select("id,slug,title,summary,description,cover_image_url")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

    if (error || !project) {
        console.error("Project could not be loaded:", error);
        showWorkError(container, "This project could not be found or is not currently published.");
        return;
    }

    updateProjectSeo(project, slug);
    container.replaceChildren();

    const heading = document.createElement("div");
    heading.className = "work-detail-heading";
    const label = document.createElement("p");
    label.className = "section-label";
    label.textContent = "PROJECT DETAILS";
    const title = document.createElement("h1");
    title.textContent = project.title || "Project";
    heading.append(label, title);

    if (project.summary) {
        const summary = document.createElement("p");
        summary.className = "work-detail-summary";
        summary.textContent = project.summary;
        heading.appendChild(summary);
    }

    container.appendChild(heading);

    if (project.cover_image_url) {
        const cover = document.createElement("img");
        cover.className = "work-detail-cover";
        cover.src = project.cover_image_url;
        cover.alt = `${project.title} cover image`;
        cover.loading = "eager";
        container.appendChild(cover);
    }

    if (project.description) {
        const description = document.createElement("div");
        description.className = "work-detail-description";
        project.description.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean).forEach(text => {
            const paragraph = document.createElement("p");
            paragraph.textContent = text;
            description.appendChild(paragraph);
        });
        container.appendChild(description);
    }

    const { data: photos, error: photoError } = await supabaseClient
        .from("work_images")
        .select("id,image_url,alt_text,caption,sort_order")
        .eq("project_id", project.id)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (photoError) {
        console.warn("Project photos could not be loaded:", photoError.message);
    }

    if (photos?.length) {
        const gallery = document.createElement("div");
        gallery.className = "work-detail-gallery";
        photos.forEach(photo => {
            const figure = document.createElement("figure");
            figure.className = "work-detail-photo";
            const image = document.createElement("img");
            image.src = photo.image_url;
            image.alt = photo.alt_text || project.title || "Project photo";
            image.loading = "lazy";
            figure.appendChild(image);
            if (photo.caption) {
                const caption = document.createElement("figcaption");
                caption.textContent = photo.caption;
                figure.appendChild(caption);
            }
            gallery.appendChild(figure);
        });

        const galleryHeading = document.createElement("h2");
        galleryHeading.className = "work-gallery-heading";
        galleryHeading.textContent = "Project Photos";
        container.append(galleryHeading, gallery);
    }

    const callout = document.createElement("div");
    callout.className = "work-detail-callout";
    const calloutTitle = document.createElement("h2");
    calloutTitle.textContent = "Have an idea of your own?";
    const calloutText = document.createElement("p");
    calloutText.textContent = "Tell me what you are looking to make, and let's work out how to bring it to life.";
    const link = document.createElement("a");
    link.className = "primary";
    link.href = "quote.html";
    link.textContent = "Start a Project";
    callout.append(calloutTitle, calloutText, link);
    container.appendChild(callout);
}

function showWorkError(container, message) {
    container.replaceChildren();
    const error = document.createElement("p");
    error.className = "work-loading work-error";
    error.textContent = message;
    container.appendChild(error);
}


function updateProjectSeo(project, slug) {
    const title = `${project.title || "Project"} | PlasticBlocks3D`;
    const summarySource = project.summary || project.description ||
        "View this project from PlasticBlocks3D's portfolio of custom 3D design and printing work.";
    const description = String(summarySource).replace(/\s+/g, " ").trim().slice(0, 300);
    const canonicalUrl = new URL(window.location.pathname, window.location.origin);
    canonicalUrl.searchParams.set("slug", project.slug || slug);

    document.title = title;

    function setMeta(selector, attribute, value, createName, createProperty) {
        let element = document.head.querySelector(selector);
        if (!element) {
            element = document.createElement("meta");
            if (createName) element.setAttribute("name", createName);
            if (createProperty) element.setAttribute("property", createProperty);
            document.head.appendChild(element);
        }
        element.setAttribute(attribute, value);
    }

    setMeta('meta[name="description"]', "content", description, "description");
    setMeta('meta[property="og:title"]', "content", title, null, "og:title");
    setMeta('meta[property="og:description"]', "content", description, null, "og:description");
    setMeta('meta[property="og:url"]', "content", canonicalUrl.toString(), null, "og:url");
    setMeta('meta[name="twitter:title"]', "content", title, "twitter:title");
    setMeta('meta[name="twitter:description"]', "content", description, "twitter:description");

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl.toString();

    const schema = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "name": project.title || "PlasticBlocks3D project",
        "description": description,
        "url": canonicalUrl.toString(),
        "creator": { "@id": "https://plasticblocks3d.com/#organization" }
    };
    if (project.cover_image_url) schema.image = project.cover_image_url;

    let schemaElement = document.getElementById("project-structured-data");
    if (!schemaElement) {
        schemaElement = document.createElement("script");
        schemaElement.type = "application/ld+json";
        schemaElement.id = "project-structured-data";
        document.head.appendChild(schemaElement);
    }
    schemaElement.textContent = JSON.stringify(schema);
}
