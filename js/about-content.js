/* Render editable About sections while keeping the original HTML as a
   fallback if the content tables have not been configured yet. */

document.addEventListener("DOMContentLoaded", loadAboutPageContent);

async function loadAboutPageContent() {
    const container = document.getElementById("aboutContent");
    if (!container || typeof supabaseClient === "undefined") return;

    const { data, error } = await supabaseClient
        .from("about_sections")
        .select("id,title,content,image_url,sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (error) {
        console.warn("Editable About content is not available yet:", error.message);
        return;
    }

    if (!data?.length) {
        container.replaceChildren();
        const message = document.createElement("p");
        message.className = "about-empty-message";
        message.textContent = "More about PlasticBlocks3D is coming soon.";
        container.appendChild(message);
        return;
    }

    container.replaceChildren();

    data.forEach(section => {
        const card = document.createElement("article");
        card.className = "about-card";

        if (section.image_url) {
            const image = document.createElement("img");
            image.className = "about-section-image";
            image.src = section.image_url;
            image.alt = section.title || "About PlasticBlocks3D";
            image.loading = "lazy";
            card.appendChild(image);
        }

        const heading = document.createElement("h2");
        heading.textContent = section.title || "";
        card.appendChild(heading);

        (section.content || "").split(/\n\s*\n/).map(text => text.trim()).filter(Boolean).forEach(paragraphText => {
            const paragraph = document.createElement("p");
            paragraph.textContent = paragraphText;
            card.appendChild(paragraph);
        });

        container.appendChild(card);
    });
}
