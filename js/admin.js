requireAdminLogin();

console.log("ADMIN DASHBOARD LOADED");


let allQuotes = [];

let selectedQuote = null;

let quoteMutationInProgress = false;

let visitorChart = null;



document.addEventListener(
"DOMContentLoaded",
async()=>{


if(!await checkAdmin()){
return;
}


setupButtons();

setupSearch();

setupFilter();

setupStatusCards();


await loadQuotes();

await loadAnalytics();


});





// =============================
// LOGIN CHECK
// =============================


async function checkAdmin(){

    const { data, error } = await supabaseClient.auth.getSession();

    if(error){
        console.error("Could not verify admin session:", error);
        window.location.href = "login.html";
        return false;
    }

    if(!data.session){
        window.location.href = "login.html";
        return false;
    }

    // A signed-in account is not automatically an administrator. The
    // database allow-list is the source of truth for admin access.
    const { data: isAdmin, error: adminError } = await supabaseClient.rpc("is_site_admin");

    if(adminError || isAdmin !== true){
        console.error("This account is not authorized for the admin dashboard:", adminError);
        alert("This account does not have administrator access. Add its Auth user ID to public.site_admins in Supabase.");
        window.location.href = "login.html";
        return false;
    }

    return true;

}






// =============================
// BUTTONS
// =============================


function setupButtons(){


const logout =
document.getElementById("logoutButton");



if(logout){

logout.onclick=async()=>{


await supabaseClient.auth.signOut();


window.location.href="login.html";


};


}





const refresh =
document.getElementById("refreshButton");



if(refresh){

refresh.onclick=async()=>{


await loadQuotes();

await loadAnalytics();


};


}


}









// =============================
// LOAD QUOTES
// =============================


async function loadQuotes(){



const {

data,

error

}=

await supabaseClient

.from("quote_requests")

.select("*")

.order(
"created_at",
{
ascending:false
}
);





if(error){

console.error(error);

return;

}



allQuotes=data || [];


updateCounters();


displayQuotes(allQuotes);



}









// =============================
// DISPLAY LIST
// =============================


function displayQuotes(quotes){


const box =
document.getElementById("quotes");



box.innerHTML="";




if(quotes.length===0){

box.innerHTML=

`
<p>No requests found.</p>
`;

return;

}




quotes.forEach(q=>{


box.innerHTML +=

`

<div class="quote-card"

onclick="openQuote('${q.id}')">


<h3>
${q.project_name || "Unnamed Project"}
</h3>


<p>
${q.name || "Unknown"}
</p>


<p>
${q.project_type || ""}
</p>


<span class="status-badge">

${q.status || "New"}

</span>


</div>

`;



});


}









// =============================
// OPEN DETAILS
// =============================


window.openQuote=function(id){



selectedQuote=

allQuotes.find(
q=>q.id==id
);



if(!selectedQuote)
return;





const panel=

document.getElementById(
"detailsPanel"
);





panel.innerHTML=

`

<div class="details-card">


<h2>

${selectedQuote.project_name}

</h2>


<div class="quote-id-box">


<p>

<b>Tracking Number:</b>

</p>


<span id="adminQuoteID">

${selectedQuote.quote_id || "No ID"}

</span>


<br><br>


<button

class="primary"

onclick="copyQuoteID()">

Copy ID

</button>


</div>



<p>

<b>Customer:</b>

${selectedQuote.name}

</p>



<p>

<b>Email:</b>

<a href="mailto:${selectedQuote.email}">

${selectedQuote.email}

</a>

</p>



<p>

<b>Submitted:</b>

${new Date(
selectedQuote.created_at
)
.toLocaleString()}

</p>



<h3>
Description
</h3>


<p>

${selectedQuote.details}

</p>






<h3>
Files
</h3>


${
selectedQuote.file_link

?

selectedQuote.file_link

.split("\n")

.map(file=>

`

<a

class="file-button"

href="${file}"

target="_blank">

📎 Open File

</a>

<br>

`

)

.join("")

:

"No files uploaded"

}







<h3>
Quote Information
</h3>


<label>
Estimated Price
</label>


<input

id="priceEditor"

type="number"

value="${selectedQuote.price || ""}"

placeholder="Example: 75"

>





<label>
Internal Notes
</label>


<textarea

id="notesEditor"

rows="5"

placeholder="Customer details, material, ideas..."

>

${selectedQuote.notes || ""}

</textarea>







<h3>
Status
</h3>



<select id="statusEditor">


${statusOptions(selectedQuote.status)}


</select>





<br><br>



<button

class="primary"

onclick="saveQuote()">

Save Changes

</button>



<button

class="archive-button"

onclick="archiveQuote()">

Archive

</button>

<button

class="danger-button"

onclick="deleteQuote()">

Delete Request

</button>

</div>


`;



}









function statusOptions(current){

    let list=[

    "New",

    "Reviewing",

    "Designing",

    "Printing",

    "Quality Check",

    "Completed",

    "Archived"

    ];


    return list.map(s=>


    `

    <option

    value="${s}"

    ${s===current?"selected":""}>

    ${s}

    </option>


    `

    ).join("");

}





// =============================
// CUSTOMER STATUS EMAIL
// =============================

// Calls the protected Supabase Edge Function after a real status change.
// The function verifies the signed-in site administrator and reads the
// customer details from quote_requests on the server before sending via Resend.
async function sendCustomerStatusEmail(quoteRequestId, oldStatus, newStatus){

    const { data, error } = await supabaseClient.functions.invoke(
        "quote-status-email",
        {
            body: {
                quote_request_id: quoteRequestId,
                old_status: oldStatus,
                new_status: newStatus
            }
        }
    );

    if(error){
        throw new Error(error.message || "The status notification could not be sent.");
    }

    if(data && data.error){
        throw new Error(data.error);
    }

    return data;

}



// =============================
// SAVE EVERYTHING
// =============================


window.saveQuote=async()=>{


if(!selectedQuote)
return;

if(quoteMutationInProgress) return;
quoteMutationInProgress = true;

try{



const newStatus =

document.getElementById(
"statusEditor"
).value;



const oldStatus =

selectedQuote.status;





let update={


status:newStatus,


price:
document.getElementById(
"priceEditor"
).value,


notes:
document.getElementById(
"notesEditor"
).value,


updated_at:
new Date()


};






// =============================
// SAVE QUOTE CHANGES
// =============================


const {error}=

await supabaseClient

.from("quote_requests")

.update(update)

.eq(
"id",
selectedQuote.id
);





if(error){

console.error(error);

alert(
"Could not save changes."
);

return;

}








// =============================
// SAVE STATUS HISTORY AND NOTIFY THE CUSTOMER
// ============================================

let saveNotice = "";

if(oldStatus !== newStatus){

    const { error: historyError } = await supabaseClient
        .from("quote_history")
        .insert([{
            quote_id: selectedQuote.quote_id,
            old_status: oldStatus,
            new_status: newStatus
        }]);

    if(historyError){
        console.error("History error:", historyError);
        saveNotice += "\nThe status was updated, but its timeline entry could not be saved.";
    }

    // Price or notes edits alone never trigger an email.
    try{
        await sendCustomerStatusEmail(selectedQuote.id, oldStatus, newStatus);
        saveNotice += "\nThe customer has been notified by email.";
    }catch(emailError){
        console.error("Customer status email failed:", emailError);
        saveNotice += `\nWARNING: The status was saved, but the customer email could not be sent. ${emailError.message || "Check the quote-status-email function logs."}`;
    }

}

alert("Saved!" + saveNotice);

await loadQuotes();


openQuote(selectedQuote.id);




}catch(unexpectedError){
    console.error("Could not save quote changes:", unexpectedError);
    alert("An unexpected error occurred while saving this request.");
}finally{
    quoteMutationInProgress = false;
}

}





// =============================
// ARCHIVE
// =============================


window.archiveQuote=async()=>{

    if(!selectedQuote)
        return;

    if(quoteMutationInProgress) return;
    quoteMutationInProgress = true;

    try{

    const quoteRequestId = selectedQuote.id;
    const previousStatus = selectedQuote.status;
    const nextStatus = "Archived";
    const statusChanged = previousStatus !== nextStatus;

    const { error } = await supabaseClient
        .from("quote_requests")
        .update({
            status: nextStatus,
            updated_at: new Date()
        })
        .eq("id", quoteRequestId);

    if(error){
        console.error(error);
        alert("Could not archive this request.");
        return;
    }

    let archiveNotice = "";

    if(statusChanged){
        const { error: historyError } = await supabaseClient
            .from("quote_history")
            .insert([{
                quote_id: selectedQuote.quote_id,
                old_status: previousStatus,
                new_status: nextStatus
            }]);

        if(historyError){
            console.error("Archive history error:", historyError);
            archiveNotice += "\nThe archive status was saved, but the timeline entry could not be saved.";
        }

        try{
            await sendCustomerStatusEmail(quoteRequestId, previousStatus, nextStatus);
            archiveNotice += "\nThe customer has been notified by email.";
        }catch(emailError){
            console.error("Customer archive email failed:", emailError);
            archiveNotice += `\nWARNING: The request was archived, but the customer email could not be sent. ${emailError.message || "Check the quote-status-email function logs."}`;
        }
    }

    alert("Request archived." + archiveNotice);

    await loadQuotes();

    document.getElementById("detailsPanel").innerHTML = `
        <p>Select a request.</p>
    `;

    }catch(unexpectedError){
        console.error("Could not archive quote request:", unexpectedError);
        alert("An unexpected error occurred while archiving this request.");
    }finally{
        quoteMutationInProgress = false;
    }

};




// =============================
// PERMANENTLY DELETE A REQUEST
// =============================

window.deleteQuote = async function(){

    if(!selectedQuote) return;

    const quoteToDelete = selectedQuote;
    const label = quoteToDelete.project_name || quoteToDelete.quote_id || "this request";

    const confirmed = window.confirm(
        `Permanently delete "${label}"?\n\nThis removes the request from the dashboard and cannot be undone.`
    );

    if(!confirmed) return;

    const deleteButton = document.querySelector('.details-card .danger-button');
    if(deleteButton){
        deleteButton.disabled = true;
        deleteButton.textContent = "Deleting...";
    }

    // Remove the request's status history first so a foreign-key relationship
    // cannot prevent the request itself from being deleted.
    if(quoteToDelete.quote_id){
        const { error: historyError } = await supabaseClient
            .from("quote_history")
            .delete()
            .eq("quote_id", quoteToDelete.quote_id);

        if(historyError){
            console.error("Could not remove quote history:", historyError);
            alert(`The request was not deleted because its status history could not be removed.\n\n${historyError.message}`);
            if(deleteButton){
                deleteButton.disabled = false;
                deleteButton.textContent = "Delete Request";
            }
            return;
        }
    }

    const { error } = await supabaseClient
        .from("quote_requests")
        .delete()
        .eq("id", quoteToDelete.id);

    if(error){
        console.error("Request deletion failed:", error);
        alert(`The request could not be deleted.\n\n${error.message}`);
        if(deleteButton){
            deleteButton.disabled = false;
            deleteButton.textContent = "Delete Request";
        }
        return;
    }

    // Clean up uploaded customer attachments from the quote-files bucket.
    // Failure here should not undo the successful request deletion.
    const attachmentLinks = (quoteToDelete.file_link || "")
        .split("\n")
        .map(link => link.trim())
        .filter(Boolean);

    const storageMarker = "/storage/v1/object/public/quote-files/";
    const attachmentPaths = attachmentLinks
        .filter(link => link.includes(storageMarker))
        .map(link => {
            const encodedPath = link.slice(link.indexOf(storageMarker) + storageMarker.length).split("?")[0];
            try { return decodeURIComponent(encodedPath); }
            catch { return encodedPath; }
        });

    if(attachmentPaths.length){
        const { error: storageError } = await supabaseClient.storage
            .from("quote-files")
            .remove(attachmentPaths);
        if(storageError) console.warn("Request deleted, but attachment cleanup failed:", storageError);
    }

    selectedQuote = null;
    document.getElementById("detailsPanel").innerHTML = "<p>Select a request.</p>";
    await loadQuotes();
    alert("Request deleted.");
};


// =============================
// COUNTERS
// =============================


function updateCounters(){



let ids={

New:"newCount",

Reviewing:"reviewCount",

Designing:"designCount",

Printing:"printingCount",

"Quality Check":"qualityCount",

Completed:"completeCount",

Archived:"archiveCount"

};




Object.entries(ids)

.forEach(([status,id])=>{


document.getElementById(id).textContent=

allQuotes.filter(
q=>q.status===status
).length;



});



}









// =============================
// SEARCH
// =============================


function setupSearch(){



let input=

document.getElementById(
"searchQuotes"
);



if(!input)
return;




input.addEventListener(
"input",
()=>{


let text=input.value.toLowerCase();



displayQuotes(

allQuotes.filter(q=>

(q.name||"")
.toLowerCase()
.includes(text)


||

(q.email||"")
.toLowerCase()
.includes(text)


||

(q.project_name||"")
.toLowerCase()
.includes(text)


)


);



});


}









// =============================
// FILTER
// =============================


function setupFilter(){

const filter =
document.getElementById("statusFilter");


if(!filter)
return;



filter.addEventListener(
"change",
()=>{


const value =
filter.value;



if(value==="all"){

displayQuotes(allQuotes);

return;

}



displayQuotes(

allQuotes.filter(
q=>q.status===value
)

);


});


}







// =============================
// STATUS CARD FILTERS
// =============================


function setupStatusCards(){


const cards =
document.querySelectorAll(
".filter-card"
);



cards.forEach(card=>{


card.addEventListener(
"click",
()=>{


const status =
card.dataset.status;



displayQuotes(

allQuotes.filter(
q=>q.status===status
)

);


});


});


}









// =============================
// ANALYTICS
// =============================


async function loadAnalytics(){


const {
data,
error
}

=
await supabaseClient

.from("site_visits")

.select("*");



if(error){

console.error(
"Analytics error:",
error
);

return;

}



const visits =
data || [];





// TOTAL


const totalVisitorsEl = document.getElementById("totalVisitors");
if(totalVisitorsEl) totalVisitorsEl.textContent = visits.length;







// TODAY


const today =
new Date()
.toISOString()
.split("T")[0];



const todayVisitorsEl = document.getElementById("todayVisitors");
if(todayVisitorsEl) todayVisitorsEl.textContent =


visits.filter(
v=>{

let d =
v.created_at
?
new Date(v.created_at)
.toISOString()
.split("T")[0]
:
v.date;


return d===today;


}

).length;









// THIS WEEK


const weekAgo =
new Date();



weekAgo.setDate(
weekAgo.getDate()-7
);



const weekVisitorsEl = document.getElementById("weekVisitors");
if(weekVisitorsEl) weekVisitorsEl.textContent =


visits.filter(
v=>


new Date(
v.created_at
) >= weekAgo


).length;









// PAGE COUNTS


let pages={};



visits.forEach(v=>{


let page =
v.page || "/";


pages[page] =
(pages[page] || 0)+1;


});






let top="-";

let highest=0;



Object.entries(pages)

.forEach(
([page,count])=>{


if(count>highest){

highest=count;

top=page;

}


});




const topPageEl = document.getElementById("topPage");
if(topPageEl) topPageEl.textContent = top;







// TABLE


const table =
document.getElementById(
"pageStats"
);



if(table){


table.innerHTML="";


Object.entries(pages)

.sort(
(a,b)=>b[1]-a[1]
)

.forEach(
([page,count])=>{


table.innerHTML += `

<tr>

<td>${page}</td>

<td>${count}</td>

</tr>

`;


});


}









// GRAPH


let labels=[];

let values=[];



for(let i=6;i>=0;i--){


let d =
new Date();


d.setDate(
d.getDate()-i
);



let day =
d.toISOString()
.split("T")[0];



labels.push(
day.substring(5)
);



values.push(

visits.filter(
v=>{


let visitDate =
v.created_at
?
new Date(v.created_at)
.toISOString()
.split("T")[0]
:
v.date;


return visitDate===day;


}

).length

);



}








if(visitorChart){

visitorChart.destroy();

}




const canvas =
document.getElementById(
"visitorChart"
);



if(canvas){


visitorChart =
new Chart(
canvas,
{

type:"line",

data:{


labels:labels,


datasets:[{

label:"Visitors",

data:values,

borderWidth:3,

tension:.3,

fill:true

}]


},



options:{


responsive:true,


maintainAspectRatio:false


}


}

);


}



}

// =============================
// COPY QUOTE ID
// =============================


window.copyQuoteID = async function(){


const id =

document.getElementById(
"adminQuoteID"
).textContent;



if(!id || id==="No ID"){

alert(
"No Quote ID available."
);

return;

}



await navigator.clipboard.writeText(id);



alert(
"Quote ID copied!"
);


}