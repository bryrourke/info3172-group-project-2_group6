import { populateFormExistRecord, handleDeleteRecord } from "./app.js";
import { db } from "./firebase-config.js";
import { ref, set, get, query, orderByChild, equalTo, remove, onValue, child } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

//retrieve a single record by email
export const retrieveRecordByEmail = async (email) => {
    const volunteersRef = ref(db, "volunteers");
    const q = query(volunteersRef, orderByChild("email"), equalTo(email));
    console.log(q);

    const snapshot = await get(q);
    if(snapshot.exists()) {
        return snapshot.val();
    }
    else {
        return false;
    }
}

//retrieve a single record by ID
export const retrieveRecordByID = async (volunteerID) => {
    console.log(volunteerID);
    const volunteerRef = ref(db, `volunteers/${volunteerID}`);
    const snapshot = await get((volunteerRef));

    if(snapshot.exists()) {
        return snapshot.val();
    }
    else {
        return false;
    }
}

//add volunteer record
export const addVolunteer = async (volunteerInfo) => {

    console.log(volunteerInfo);
    const { volunteerID, firstName, lastName, ...rest } = volunteerInfo;

    const userID = firstName.slice(0, 1).toUpperCase()
            + lastName.slice(0, 1).toUpperCase()
            + String(Math.ceil(Math.random() * 10000)).padStart(5, "0");
    console.log(userID)

    //connect to firebase realtime database and add a new object in the volunteers 
    //directory with the userID as the key
    await set(ref(db, "volunteers/" + userID), {
        // volunteerID: userID.toUpperCase(),
        volunteerID: userID,
        firstName: firstName.toLowerCase(),
        lastName: lastName.toLowerCase(),
        ...rest,
        status: "active"
    });

    return true;
};

//remove volunteer record
export const deleteRecord = async (volunteerID) => {
    const volunteerRef = ref(db, `volunteers/${volunteerID}`);

    await remove(volunteerRef);
    console.log("removal successful");

};

export const updateRecord = async (volunteerInfo) => {
    const { volunteerID, firstName, lastName, ...rest } = volunteerInfo;

    //connect to firebase realtime database and add a new object in the volunteers 
    //directory with the userID as the key
    await set(ref(db, "volunteers/" + volunteerID), {
        // volunteerID: userID.toUpperCase(),
        volunteerID: volunteerID,
        firstName: firstName.toLowerCase(),
        lastName: lastName.toLowerCase(),
        ...rest,
        status: "active"
    });

    return true;
}

//retrieve records from firebase realtime database and populate the registered volunteers table
export const retrieveRecords = async () => {
    const volunteersRef = ref(db, "volunteers");
    const tableBody = document.getElementById("records-table-body");

    //query to sort by last name
    const soryByLastName = query(volunteersRef, orderByChild("lastName"));


    onValue(soryByLastName, (snapshot) => {
        tableBody.innerHTML = "";
        
        if(!snapshot.exists()) {
            tableBody.innerHTML = `<tr><td colspan="12" style="text-align: center; font-weight: bold">No Records found.</td></tr>`;
            return;
        }

        const data = [];
        snapshot.forEach(record => { data.push(record.val()) });

        //create html for cells and rows with data from firebase for each record
        data.forEach(record => {
            const row = document.createElement("tr");
            let rowCells = "";
            const createCell = (d) => rowCells += `<td>${d}</td>`;
            const availability = record.availability.map(d => d.replace("-", " "));
            let availabilityString = "";
            availability.forEach(d => availabilityString += `${d}<br>`);
            createCell(record.volunteerID);
            createCell(`${record.firstName.charAt(0).toUpperCase()}${record.firstName.slice(1)} ${record.lastName.charAt(0).toUpperCase()}${record.lastName.slice(1)}`);
            createCell(record.email);
            createCell(record.phone);
            createCell(record.preferredRole.replaceAll("-", " "));
            createCell(availabilityString);
            createCell("<div class='d-flex flex-wrap justify-content-center align-items-center gap-2'>"
                            + "<button type='button' class='btn btn-primary w-100 record-edit-btn'>Edit</button>"
                            + "<button type='button' class='btn btn-danger w-100 record-delete-btn'>Delete</button></div>");

            row.innerHTML = rowCells;
            row.className = "record-row"
            tableBody.appendChild(row)
        });

        //add event listeners to edit and delete record buttons
        const editButtons = document.querySelectorAll(".record-edit-btn");
        const deleteButtons = document.querySelectorAll(".record-delete-btn");

        editButtons.forEach(btn => {
            btn.addEventListener("click", (event) => {
                const row = event.target.closest(".record-row");
                const volunteerID = Array.from(row.children)[0].innerText;
                console.log(volunteerID);

                populateFormExistRecord(volunteerID);
            });
        });
        deleteButtons.forEach(btn => {
            btn.addEventListener("click", (event) => {
                const row = event.target.closest(".record-row");
                const volunteerID = Array.from(row.children)[0].innerText;
                console.log(volunteerID);

                handleDeleteRecord(volunteerID);
            });
        });
    });
};