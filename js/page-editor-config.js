/*
 * Page editor field definitions. Defaults mirror the current HTML so the
 * admin can preview and restore the original copy without a database seed.
 */
window.PAGE_EDITOR_SCHEMAS = [
  {
    key: "global",
    title: "Site-wide content",
    description: "These fields are shared by the header and footer across the public website.",
    previewHref: "../index.html",
    fields: [
      { key: "brand_name", label: "Brand name", group: "Brand", type: "text", default: "PlasticBlocks3D" },
      { key: "brand_tagline", label: "Brand tagline", group: "Brand", type: "text", default: "Designed. Engineered. Printed." },
      { key: "footer_note", label: "Footer description", group: "Footer", type: "textarea", default: "Built by one maker,\none project at a time." },
      { key: "footer_explore_heading", label: "Explore column heading", group: "Footer", type: "text", default: "Explore" },
      { key: "footer_coming_heading", label: "Coming Soon column heading", group: "Footer", type: "text", default: "Coming Soon" }
    ]
  },
  {
    key: "home",
    title: "Home page",
    description: "Edit the homepage hero, service summaries, and closing call-to-action. Featured projects update automatically with the four newest images from Works / Projects.",
    previewHref: "../index.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "PlasticBlocks3D | Custom 3D Design, CAD & 3D Printing" },
      { key: "seo_description", label: "Search description (meta description)", group: "Page settings", type: "textarea", default: "PlasticBlocks3D offers custom CAD design, 3D printing, replacement parts, functional prototypes, and one-of-a-kind creations. Share an idea, sketch, or 3D model to request a project quote." },
      { key: "hero_eyebrow", label: "Hero eyebrow", group: "Hero", type: "text", default: "CUSTOM DESIGN • CAD • 3D PRINTING" },
      { key: "hero_heading", label: "Hero heading", group: "Hero", type: "textarea", default: "Turning Ideas Into\nReality" },
      { key: "hero_description", label: "Hero description", group: "Hero", type: "textarea", default: "Custom-designed parts, prototypes, replacements, and creative projects built one layer at a time." },
      { key: "hero_primary_button", label: "Primary button text", group: "Hero", type: "text", default: "Start A Project" },
      { key: "hero_secondary_button", label: "Secondary button text", group: "Hero", type: "text", default: "View Projects" },
      { key: "hero_image", label: "Hero image", group: "Hero images", type: "image", default: "/images/bracket-transparent.png" },
      { key: "hero_image_alt", label: "Hero image description (alt text)", group: "Hero images", type: "text", default: "Custom 3D printed bracket" },
      { key: "home_services_heading", label: "Services section heading", group: "Services summary", type: "text", default: "What I Do" },
      { key: "home_service_1_heading", label: "Service 1 heading", group: "Services summary", type: "text", default: "🛠 CAD Design" },
      { key: "home_service_1_text", label: "Service 1 description", group: "Services summary", type: "textarea", default: "Custom 3D models created from ideas,\nsketches, or existing parts." },
      { key: "home_service_2_heading", label: "Service 2 heading", group: "Services summary", type: "text", default: "🖨 3D Printing" },
      { key: "home_service_2_text", label: "Service 2 description", group: "Services summary", type: "textarea", default: "Quality prints created from your designs\nor custom models." },
      { key: "home_service_3_heading", label: "Service 3 heading", group: "Services summary", type: "text", default: "🔧 Replacement Parts" },
      { key: "home_service_3_text", label: "Service 3 description", group: "Services summary", type: "textarea", default: "Restore broken or unavailable parts\nwith custom solutions." },
      { key: "home_featured_heading", label: "Featured projects heading", group: "Featured projects", type: "text", default: "Featured Projects" },
      { key: "home_featured_button", label: "Featured projects button", group: "Featured projects", type: "text", default: "View Full Gallery" },
      { key: "home_cta_heading", label: "Closing section heading", group: "Closing call-to-action", type: "text", default: "Have A Project Idea?" },
      { key: "home_cta_text", label: "Closing section description", group: "Closing call-to-action", type: "textarea", default: "Whether you have a design ready or just an idea,\nI can help bring it to life." },
      { key: "home_cta_button", label: "Closing section button", group: "Closing call-to-action", type: "text", default: "Request A Quote" }
    ]
  },
  {
    key: "services",
    title: "Services page",
    description: "Edit the Services page introduction, all six service cards, and its closing call-to-action.",
    previewHref: "services.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "Custom 3D Printing & CAD Design Services | PlasticBlocks3D" },
      { key: "seo_description", label: "Search description (meta description)", group: "Page settings", type: "textarea", default: "Explore PlasticBlocks3D services: custom CAD design, 3D printing, replacement parts, prototype development, creative projects, and design improvements." },
      { key: "eyebrow", label: "Small section label", group: "Page header", type: "text", default: "SERVICES" },
      { key: "page_heading", label: "Page heading", group: "Page header", type: "text", default: "Things I Can Help Build" },
      { key: "page_intro", label: "Page introduction", group: "Page header", type: "textarea", default: "From custom designs to replacement parts,\nI help turn ideas into real objects." },
      { key: "service_1_heading", label: "Service 1 heading", group: "Service cards", type: "text", default: "🛠 Custom CAD Design" },
      { key: "service_1_text", label: "Service 1 description", group: "Service cards", type: "textarea", default: "Starting with a sketch, idea, or existing object,\nI can create a custom 3D model designed around\nyour needs." },
      { key: "service_2_heading", label: "Service 2 heading", group: "Service cards", type: "text", default: "🖨 Custom 3D Printing" },
      { key: "service_2_text", label: "Service 2 description", group: "Service cards", type: "textarea", default: "Have an STL file ready?\nI can bring your design into the physical world\nwith quality 3D printing." },
      { key: "service_3_heading", label: "Service 3 heading", group: "Service cards", type: "text", default: "🔧 Replacement Parts" },
      { key: "service_3_text", label: "Service 3 description", group: "Service cards", type: "textarea", default: "Need a plastic part that is no longer available?\nI can recreate and improve replacement parts." },
      { key: "service_4_heading", label: "Service 4 heading", group: "Service cards", type: "text", default: "💡 Creative Projects" },
      { key: "service_4_text", label: "Service 4 description", group: "Service cards", type: "textarea", default: "Have a unique idea?\nI enjoy designing unusual creations,\nprototypes, and one-of-a-kind projects." },
      { key: "service_5_heading", label: "Service 5 heading", group: "Service cards", type: "text", default: "⚙ Prototype Development" },
      { key: "service_5_text", label: "Service 5 description", group: "Service cards", type: "textarea", default: "Need to test an idea before manufacturing?\nI can help create functional prototypes." },
      { key: "service_6_heading", label: "Service 6 heading", group: "Service cards", type: "text", default: "📐 Design Improvements" },
      { key: "service_6_text", label: "Service 6 description", group: "Service cards", type: "textarea", default: "Already have a design?\nI can help modify, improve, or optimize it." },
      { key: "cta_heading", label: "Closing section heading", group: "Closing call-to-action", type: "text", default: "Have A Project In Mind?" },
      { key: "cta_text", label: "Closing section description", group: "Closing call-to-action", type: "textarea", default: "Every project starts with an idea.\nTell me what you are building and we can find the best solution." },
      { key: "cta_button", label: "Closing section button", group: "Closing call-to-action", type: "text", default: "Request A Quote" }
    ]
  },
  {
    key: "works",
    title: "Works page",
    description: "Edit the Works page introduction and closing call-to-action. Add, remove, publish, and photograph individual projects in the Works / Projects tab.",
    previewHref: "gallery.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "3D Printing Projects & Prototypes | PlasticBlocks3D" },
      { key: "seo_description", label: "Search description (meta description)", group: "Page settings", type: "textarea", default: "View PlasticBlocks3D project examples, including custom 3D printed creations, functional prototypes, and replacement parts." },
      { key: "eyebrow", label: "Small section label", group: "Page header", type: "text", default: "OUR WORK" },
      { key: "page_heading", label: "Page heading", group: "Page header", type: "text", default: "Selected Projects" },
      { key: "page_intro", label: "Page introduction", group: "Page header", type: "textarea", default: "A collection of custom designs, prototypes, and finished projects." },
      { key: "cta_heading", label: "Closing section heading", group: "Closing call-to-action", type: "text", default: "Have an idea?" },
      { key: "cta_text", label: "Closing section description", group: "Closing call-to-action", type: "textarea", default: "Every project starts somewhere.\nIf you have an idea you would like to bring to life,\nI would love to help create it." },
      { key: "cta_button", label: "Closing section button", group: "Closing call-to-action", type: "text", default: "Start A Project" }
    ]
  },
  {
    key: "quote",
    title: "Request Quote page",
    description: "Edit the introduction, callout cards, form headings, labels, button text, and helper copy. Form field IDs and submission behavior remain unchanged.",
    previewHref: "quote.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "Request a Custom 3D Printing Quote | PlasticBlocks3D" },
      { key: "seo_description", label: "Search description (meta description)", group: "Page settings", type: "textarea", default: "Request a custom 3D design or printing quote from PlasticBlocks3D. Share your idea, measurements, photos, drawings, or existing 3D model." },
      { key: "eyebrow", label: "Small section label", group: "Page header", type: "text", default: "REQUEST A PROJECT" },
      { key: "page_heading", label: "Page heading", group: "Page header", type: "text", default: "Let's Build Something Together" },
      { key: "page_intro", label: "Page introduction", group: "Page header", type: "textarea", default: "Have an idea, broken part, design concept, or custom project?\nTell me what you need and I will help figure out the best solution." },
      { key: "choice_1_heading", label: "First callout heading", group: "Request options", type: "text", default: "💬 Ask A Question" },
      { key: "choice_1_text", label: "First callout description", group: "Request options", type: "textarea", default: "Have a question about materials, pricing,\nor what is possible?" },
      { key: "choice_1_button", label: "First callout button", group: "Request options", type: "text", default: "Send Message" },
      { key: "choice_2_heading", label: "Second callout heading", group: "Request options", type: "text", default: "🛠 Request A Quote" },
      { key: "choice_2_text", label: "Second callout description", group: "Request options", type: "textarea", default: "Need a custom design, replacement part,\nor 3D printed creation?" },
      { key: "choice_2_button", label: "Second callout button", group: "Request options", type: "text", default: "Start Project" },
      { key: "message_form_heading", label: "Quick message form heading", group: "Form headings", type: "text", default: "Quick Message" },
      { key: "project_form_heading", label: "Project form heading", group: "Form headings", type: "text", default: "Project Details" },
      { key: "message_name_label", label: "Quick message: name label", group: "Quick message form", type: "text", default: "Name" },
      { key: "message_name_placeholder", label: "Quick message: name placeholder", group: "Quick message form", type: "text", default: "Your name" },
      { key: "message_email_label", label: "Quick message: email label", group: "Quick message form", type: "text", default: "Email" },
      { key: "message_email_placeholder", label: "Quick message: email placeholder", group: "Quick message form", type: "text", default: "Your email" },
      { key: "message_body_label", label: "Quick message: message label", group: "Quick message form", type: "text", default: "Message" },
      { key: "message_body_placeholder", label: "Quick message: message placeholder", group: "Quick message form", type: "text", default: "How can I help?" },
      { key: "message_submit_button", label: "Quick message: submit button", group: "Quick message form", type: "text", default: "Send Message" },
      { key: "project_name_label", label: "Project form: name label", group: "Project quote form", type: "text", default: "Name" },
      { key: "project_name_placeholder", label: "Project form: name placeholder", group: "Project quote form", type: "text", default: "Your name" },
      { key: "project_email_label", label: "Project form: email label", group: "Project quote form", type: "text", default: "Email" },
      { key: "project_email_placeholder", label: "Project form: email placeholder", group: "Project quote form", type: "text", default: "Your email" },
      { key: "project_title_label", label: "Project form: project name label", group: "Project quote form", type: "text", default: "Project Name" },
      { key: "project_title_placeholder", label: "Project form: project name placeholder", group: "Project quote form", type: "text", default: "Example: Custom replacement part" },
      { key: "project_type_label", label: "Project form: project type label", group: "Project quote form", type: "text", default: "Project Type" },
      { key: "project_type_option_1", label: "Project type option 1", group: "Project quote form", type: "text", default: "Custom CAD Design" },
      { key: "project_type_option_2", label: "Project type option 2", group: "Project quote form", type: "text", default: "3D Printing" },
      { key: "project_type_option_3", label: "Project type option 3", group: "Project quote form", type: "text", default: "Replacement Part" },
      { key: "project_type_option_4", label: "Project type option 4", group: "Project quote form", type: "text", default: "Custom Creation" },
      { key: "project_description_label", label: "Project form: description label", group: "Project quote form", type: "text", default: "Describe Your Project" },
      { key: "project_description_placeholder", label: "Project form: description placeholder", group: "Project quote form", type: "text", default: "Describe your idea, measurements, materials, goals, or anything helpful..." },
      { key: "upload_files_label", label: "Upload files label", group: "Project quote form", type: "text", default: "Upload Files" },
      { key: "file_picker_button", label: "Choose files button", group: "Project quote form", type: "text", default: "📁 Choose Project Files" },
      { key: "file_count_default", label: "No-files-selected message", group: "Project quote form", type: "text", default: "No files selected" },
      { key: "file_upload_help", label: "File upload instructions", group: "Project quote form", type: "textarea", default: "Upload CAD models, 3D files, drawings, pictures, or reference documents." },
      { key: "quote_submit_button", label: "Request quote: submit button", group: "Project quote form", type: "text", default: "Request Quote" }
    ]
  },
  {
    key: "about",
    title: "About page",
    description: "Edit the page heading and introduction here. Manage the About story sections, their order, and their images in the About Page Sections tab.",
    previewHref: "about.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "About PlasticBlocks3D | Custom 3D Design & 3D Printing" },
      { key: "seo_description", label: "Search description (meta description)", group: "Page settings", type: "textarea", default: "Learn about PlasticBlocks3D, a maker-led custom design and 3D printing service focused on useful parts, replacement components, prototypes, and original creations." },
      { key: "page_heading", label: "Page heading", group: "Page header", type: "text", default: "About PlasticBlocks3D" },
      { key: "page_intro", label: "Page introduction", group: "Page header", type: "textarea", default: "Built by a maker who enjoys turning ideas into real objects." },
      { key: "about_business_overview_1", label: "Business overview — paragraph 1", group: "Business overview", type: "textarea", default: "PlasticBlocks3D is a maker-led custom 3D design and printing service offering custom CAD design, 3D printing, replacement parts, prototype development, creative one-of-a-kind projects, and design improvements." },
      { key: "about_business_overview_2", label: "Business overview — paragraph 2", group: "Business overview", type: "textarea", default: "Projects can begin with an idea, sketch, existing component, measurements, photographs, or a customer-supplied 3D model. The goal is to turn those starting points into useful physical parts and prototypes through thoughtful design and 3D printing." },
      { key: "about_business_overview_3", label: "Business overview — paragraph 3", group: "Business overview", type: "textarea", default: "To get started, send a project request with the details you have available. PlasticBlocks3D can review the idea and follow up about the next steps." }
    ]
  },
  {
    key: "contact",
    title: "Contact page",
    description: "Edit the contact introduction, information cards, contact email, and checklist.",
    previewHref: "contact.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "Contact PlasticBlocks3D | Custom 3D Design & Printing" },
      { key: "seo_description", label: "Search description (meta description)", group: "Page settings", type: "textarea", default: "Contact PlasticBlocks3D with questions about custom CAD design, 3D printing, replacement components, prototype development, or a project idea." },
      { key: "eyebrow", label: "Small section label", group: "Page header", type: "text", default: "GET IN TOUCH" },
      { key: "page_heading", label: "Page heading", group: "Page header", type: "text", default: "Contact PlasticBlocks3D" },
      { key: "page_intro", label: "Page introduction", group: "Page header", type: "textarea", default: "Have a question about a project, material, design idea,\nor custom creation?\nI would be happy to hear from you." },
      { key: "contact_card_1_heading", label: "First card heading", group: "Contact cards", type: "text", default: "Start a Project" },
      { key: "contact_card_1_paragraph_1", label: "First card description", group: "Contact cards", type: "textarea", default: "The best way to begin a project is by sending a quote request.\nInclude your idea, measurements, files, or anything that will\nhelp explain what you need." },
      { key: "contact_card_1_button", label: "First card button", group: "Contact cards", type: "text", default: "Request Quote" },
      { key: "contact_card_2_heading", label: "Second card heading", group: "Contact cards", type: "text", default: "Track Your Project" },
      { key: "contact_card_2_paragraph_1", label: "Second card description", group: "Contact cards", type: "textarea", default: "Already submitted a request?\nUse your Quote ID to view your project's current status and progress timeline." },
      { key: "contact_card_2_button", label: "Second card button", group: "Contact cards", type: "text", default: "Track Project" },
      { key: "contact_card_3_heading", label: "Email card heading", group: "Contact details", type: "text", default: "Email" },
      { key: "contact_card_3_paragraph_1", label: "Email card introduction", group: "Contact details", type: "text", default: "For questions, ideas, or general information:" },
      { key: "contact_email", label: "Contact email address", group: "Contact details", type: "email", default: "quotes@plasticblocks3d.com" },
      { key: "contact_card_4_heading", label: "Checklist card heading", group: "What to include", type: "text", default: "What To Include" },
      { key: "contact_include_1", label: "Checklist item 1", group: "What to include", type: "text", default: "Project description" },
      { key: "contact_include_2", label: "Checklist item 2", group: "What to include", type: "text", default: "Measurements or dimensions" },
      { key: "contact_include_3", label: "Checklist item 3", group: "What to include", type: "text", default: "Pictures or drawings" },
      { key: "contact_include_4", label: "Checklist item 4", group: "What to include", type: "text", default: "3D model files if available" },
      { key: "contact_include_5", label: "Checklist item 5", group: "What to include", type: "text", default: "Material preferences" }
    ]
  }
,
  {
    key: "track",
    title: "Track Project page",
    description: "Edit the public tracking page instructions and labels. Quote lookup and project status functionality remain unchanged.",
    previewHref: "track.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "Track Project | PlasticBlocks3D" },
      { key: "eyebrow", label: "Small section label", group: "Page header", type: "text", default: "PROJECT TRACKING" },
      { key: "page_heading", label: "Page heading", group: "Page header", type: "text", default: "Track Your Project" },
      { key: "page_intro", label: "Page introduction", group: "Page header", type: "textarea", default: "Enter your Quote ID to view your current project status." },
      { key: "search_heading", label: "Quote ID card heading", group: "Tracking form", type: "text", default: "Enter Quote ID" },
      { key: "search_instruction", label: "Quote ID instructions", group: "Tracking form", type: "textarea", default: "Your Quote ID can be found on your confirmation page." },
      { key: "search_placeholder", label: "Quote ID input placeholder", group: "Tracking form", type: "text", default: "Example: PB-2026-TSBJ" },
      { key: "search_button", label: "Search button text", group: "Tracking form", type: "text", default: "Check Status" },
      { key: "current_status_heading", label: "Current status heading", group: "Results labels", type: "text", default: "Current Status" },
      { key: "project_information_heading", label: "Project information heading", group: "Results labels", type: "text", default: "Project Information" },
      { key: "timeline_heading", label: "Timeline heading", group: "Results labels", type: "text", default: "Project Timeline" }
    ]
  },
  {
    key: "thank-you",
    title: "Thank You page",
    description: "Edit the confirmation message visitors see after submitting a request. The Quote ID and copy/track actions remain functional.",
    previewHref: "../thank-you.html",
    fields: [
      { key: "browser_title", label: "Browser / search title", group: "Page settings", type: "text", default: "Thank You | PlasticBlocks3D" },
      { key: "eyebrow", label: "Small section label", group: "Confirmation", type: "text", default: "REQUEST RECEIVED" },
      { key: "page_heading", label: "Page heading", group: "Confirmation", type: "text", default: "Thank You!" },
      { key: "page_intro", label: "Confirmation introduction", group: "Confirmation", type: "textarea", default: "Your project request has been successfully submitted." },
      { key: "quote_id_heading", label: "Quote ID heading", group: "Quote ID section", type: "text", default: "Your Quote ID" },
      { key: "quote_id_instruction", label: "Quote ID instructions", group: "Quote ID section", type: "textarea", default: "Save this number so you can track your project progress anytime." },
      { key: "copy_quote_button", label: "Copy button text", group: "Quote ID section", type: "text", default: "Copy Quote ID" },
      { key: "track_project_button", label: "Track project button text", group: "Quote ID section", type: "text", default: "📦 Track My Project" },
      { key: "track_project_note", label: "Tracking information", group: "Quote ID section", type: "textarea", default: "You can check your project status anytime using this button,\nor find the tracking page in the Contact section of the website." },
      { key: "next_steps_heading", label: "Next steps heading", group: "Next steps", type: "text", default: "What Happens Next?" },
      { key: "next_steps_text", label: "Next steps description", group: "Next steps", type: "textarea", default: "I will review your project details, files, and requirements.\nAfter reviewing everything, I will contact you with questions,\npricing, or the next steps." },
      { key: "thank_you_note", label: "Closing thank-you message", group: "Next steps", type: "textarea", default: "Thank you for choosing PlasticBlocks3D!" },
      { key: "return_home_button", label: "Return home button text", group: "Next steps", type: "text", default: "Return Home" }
    ]
  }
];
