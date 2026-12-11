/*
 * Homepage live Works feed.
 * Displays the four most recently uploaded gallery photos and project cover
 * images. Every card links to the related public project detail page.
 */

document.addEventListener("DOMContentLoaded", loadHomeRecentWork);

async function loadHomeRecentWork() {
    const grid = document.getElementById("homeRecentWorkGrid");
    if (!grid || typeof supabaseClient === "undefined") return;

    try {
        const { data: projects, error: projectsError } = await supabaseClient
            .from("work_projects")
            .select("id,slug,title,summary,cover_image_url,created_at,updated_at")
            .eq("published", true);

        if (projectsError) throw projectsError;
        if (!projects?.length) return;

        const projectsById = new Map(projects.map(project => [project.id, project]));
        const projectIds = projects.map(project => project.id);
        const recentItems = [];

        // Project cover images are also included, so a newly published project
        // appears on the homepage even before extra gallery photos are uploaded.
        projects.forEach(project => {
            if (!project.cover_image_url || !project.slug) return;
            recentItems.push({
                imageUrl: project.cover_image_url,
                altText: `${project.title || "Project"} cover image`,
                caption: "",
                createdAt: project.updated_at || project.created_at,
                project
            });
        });

        // Gallery photos carry their own created_at timestamp, so newly uploaded
        // photos naturally move to the front of the homepage feed.
        const { data: photos, error: photosError } = await supabaseClient
            .from("work_images")
            .select("id,project_id,image_url,alt_text,caption,created_at")
            .in("project_id", projectIds)
            .order("created_at", { ascending: false })
            .limit(100);

        if (photosError) {
            console.warn("Recent Works photos could not be loaded:", photosError.message);
        } else {
            (photos || []).forEach(photo => {
                const project = projectsById.get(photo.project_id);
                if (!project?.slug || !photo.image_url) return;
                recentItems.push({
                    imageUrl: photo.image_url,
                    altText: photo.alt_text || `${project.title || "Project"} photo`,
                    caption: photo.caption || "",
                    createdAt: photo.created_at,
                    project
                });
            });
        }

        const latestFour = recentItems
            .filter(item => isSafeHomeImageUrl(item.imageUrl))
            .sort((a, b) => timestamp(b.createdAt) - timestamp(a.createdAt))
            .filter((item, index, items) =>
                items.findIndex(other => other.imageUrl === item.imageUrl) === index
            )
            .slice(0, 4);

        if (!latestFour.length) return;

        const cards = latestFour.map(createHomeRecentCard);
        grid.replaceChildren(...cards);
    } catch (error) {
        // Keep the built-in clickable fallback cards visible if Supabase is
        // temporarily unavailable. The public homepage remains usable.
        console.warn("Homepage recent Works feed could not be loaded:", error.message || error);
    }
}

function createHomeRecentCard(item) {
    const project = item.project;
    const link = document.createElement("a");
    link.className = "gallery-card gallery-card-link home-recent-card";
    link.href = `pages/work.html?slug=${encodeURIComponent(project.slug)}`;
    link.setAttribute("aria-label", `View ${project.title || "project"}`);

    const image = document.createElement("img");
    image.src = item.imageUrl;
    image.alt = item.altText || project.title || "Project photo";
    image.loading = "lazy";
    image.decoding = "async";

    const content = document.createElement("div");
    content.className = "gallery-content";

    const heading = document.createElement("h3");
    heading.textContent = project.title || "Project";

    const description = document.createElement("p");
    description.textContent = item.caption || project.summary || "View this project and its photos.";

    const viewLink = document.createElement("span");
    viewLink.className = "gallery-view-link";
    viewLink.textContent = "View Project →";

    content.append(heading, description, viewLink);
    link.append(image, content);
    return link;
}

function timestamp(value) {
    const parsed = Date.parse(value || "");
    return Number.isFinite(parsed) ? parsed : 0;
}

function isSafeHomeImageUrl(value) {
    try {
        const url = new URL(value, window.location.origin);
        return url.protocol === "https:" || (url.protocol === "http:" && url.origin === window.location.origin);
    } catch {
        return false;
    }
}
