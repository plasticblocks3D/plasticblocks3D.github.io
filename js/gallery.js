/* Load published projects from Supabase. The hand-built gallery cards remain
   in the HTML as a fallback until the Works content has been configured. */

document.addEventListener("DOMContentLoaded", loadPublishedWorks);

async function loadPublishedWorks() {
    const grid = document.getElementById("galleryGrid");
    if (!grid || typeof supabaseClient === "undefined") return;

    const { data, error } = await supabaseClient
        .from("work_projects")
        .select("id,slug,title,summary,cover_image_url,sort_order,created_at")
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

    if (error) {
        console.warn("Published Works could not be loaded:", error.message);
        return;
    }

    if (!data?.length) return;

    grid.replaceChildren();

    data.forEach(project => {
        const link = document.createElement("a");
        link.className = "gallery-card gallery-card-link";
        link.href = `work.html?slug=${encodeURIComponent(project.slug)}`;
        link.setAttribute("aria-label", `View ${project.title}`);

        if (project.cover_image_url) {
            const image = document.createElement("img");
            image.src = project.cover_image_url;
            image.alt = project.title || "Project cover";
            image.loading = "lazy";
            link.appendChild(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "gallery-image-placeholder";
            placeholder.textContent = "PlasticBlocks3D";
            link.appendChild(placeholder);
        }

        const content = document.createElement("div");
        content.className = "gallery-content";

        const heading = document.createElement("h3");
        heading.textContent = project.title || "Untitled Project";
        const description = document.createElement("p");
        description.textContent = project.summary || "View project details and photos.";
        const more = document.createElement("span");
        more.className = "gallery-view-link";
        more.textContent = "View Project →";

        content.append(heading, description, more);
        link.appendChild(content);
        grid.appendChild(link);
    });
}
