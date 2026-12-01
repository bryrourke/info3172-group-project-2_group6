import { addVolunteer, retrieveRecords, retrieveRecordByID, retrieveRecordByEmail, updateRecord } from "./database.js";

//HTML Elements
const form = document.getElementById("registration-form");
const formMsg = document.getElementById("form-Msg");
const formContainer = document.getElementById("form-container")
const recordsTableContainer = document.getElementById("records-table-container");
const firstNameInput = document.getElementById("firstNameInput");
const lastNameInput = document.getElementById("lastNameInput");
const emailInput = document.getElementById("emailInput");
const phoneInput = document.getElementById("phoneInput");
const preferredRoleInput = document.getElementById("roleInput");
const availabilityCheckboxes = document.querySelectorAll("input[type='checkbox'][name='availability']");
const formSubmitBtn = document.getElementById("form-submit-btn");
const formUpdateBtn = document.getElementById("form-update-btn");

//form input fields validation
const inputErrorFound = (data) => {
    let error = false;
    if(data.firstName === "") {
        document.getElementById("firstNameError").innerText = "Please enter a first name.";
        error = true;
    }
    if(data.lastName === "") {
        document.getElementById("lastNameError").innerText = "Please enter a last name.";
        error = true;
    }
    if(data.email === "") {
        document.getElementById("emailError").innerText = "Please enter an email.";
        error = true;
    }
    if(data.phone === "") {
        document.getElementById("phoneError").innerText = "Please enter a phone number.";
        error = true;
    }
    if(data.preferredRole === "") {
        document.getElementById("roleError").innerText = "Please select a preferred role.";
        error = true;
    }
    if(data.availability.length === 0) {
        document.getElementById("availabilityError").innerText = "Please select your availability";
        error = true;
    }
    return error;
}

//clear form messages
const clearMessages = () => {
    const errorMessages = form.querySelectorAll("small.error-msg");
    errorMessages.forEach(elem => elem.innerText = "");
    formMsg.innerText = "";
}

const clearInputFields = () => {
    firstNameInput.value = "";
    lastNameInput.value = "";
    emailInput.value = "";
    phoneInput.value = "";
    preferredRoleInput.value = "";
    availabilityCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
}

const showVolunteersTable = () => {
    formContainer.classList.add("hidden");
    recordsTableContainer.classList.remove("hidden");
}

const showRegistrationForm = () => {
    clearMessages();
    recordsTableContainer.classList.add("hidden");
    formContainer.classList.remove("hidden");
}


const createRecordObj = (formData) => {
    //gets all checkboxes that were checked for availability and adds them to an array
    const selectedAvailability = formData.getAll("availability");
    let record = Object.fromEntries(formData.entries());
    const { availability, ...volunteerInfo } = record;
    record = { ...volunteerInfo, availability: selectedAvailability };
    return record;
}

//form submit button handler
const handleFormSubmit = async (event) => {
    event.preventDefault();
    //clear previous error messages
    clearMessages();

    //create record object from form data
    const record = createRecordObj(new FormData(event.target));

    //validate input fields data
    if(inputErrorFound(record)) {
        return;
    }

    //check if email is already in the system
    if(await retrieveRecordByEmail(record.email)) {
        document.getElementById("emailError").innerText = "A user with that email is already registered in our system.";
        return;
    }

    //add volunteer record to firebase Realtime Database
    const addSuccessful = await addVolunteer(record);

    //exit form and return to records table
    showVolunteersTable();

    //display success or failure alert message
    if(addSuccessful) {
        alert("The volunteer record has been added successfully.");
    }
    else {
        alert("We could not add a new volunteer record at this time. Please try again later.");
    }

    event.target.reset();
}


const handleFormUpdate = async (event) => {
    event.preventDefault();
    //clear previous error messages
    clearMessages();
    
    //create record object from form data
    const record = createRecordObj(new FormData(event.target.closest("#registration-form")));

    //validate input fields data
    if(inputErrorFound(record)) {
        return;
    }
    
    //find existing record to grab volunteer ID and active status properties
    const existRecord = await retrieveRecordByEmail(record.email);
    const volunteerID = Object.keys(existRecord)[0];

    const updatedRecord = {
        volunteerID: volunteerID,
        ...record,
        status: existRecord[volunteerID].status
    }

    //add volunteer record to firebase Realtime Database
    const updateSuccessful = await updateRecord(updatedRecord);
    if(updateSuccessful) {
        alert("The volunteer record has been updated successfully.");
    }
    else {
        alert("We could not update that volunteer record at this time. Please try again later.");
    }

    //exit form and return to records table
    showVolunteersTable();

    event.target.closest("#registration-form").reset();
}


const handleAddNewBtn = () => {
    formUpdateBtn.classList.add("hidden");
    formSubmitBtn.classList.remove("hidden");
    clearInputFields();
    showRegistrationForm();
}


export const populateFormExistRecord = async (volunteerID) => {
    //retrieve single volunteer record
    const volunteerRecord = await retrieveRecordByID(volunteerID);
    if(!volunteerRecord) {
        console.error("Error: volunteer record could not be found.");
        return;
    }

    //fill out form with volunteer record data
    firstNameInput.value = volunteerRecord.firstName;
    lastNameInput.value = volunteerRecord.lastName;
    emailInput.value = volunteerRecord.email;
    phoneInput.value = volunteerRecord.phone;
    preferredRoleInput.value = volunteerRecord.preferredRole;
    availabilityCheckboxes.forEach(checkbox => {
        checkbox.checked = volunteerRecord.availability.includes(checkbox.value);
    });
    
    //show the form and hide the records table
    formSubmitBtn.classList.add("hidden");
    formUpdateBtn.classList.remove("hidden");
    showRegistrationForm();
}

//button event listeners
form.addEventListener("submit", handleFormSubmit);
form.addEventListener("reset", clearMessages);
formUpdateBtn.addEventListener("click", handleFormUpdate);
document.getElementById("form-cancel-btn").addEventListener("click", () => showVolunteersTable());
document.getElementById("add-volunteer-btn").addEventListener("click", handleAddNewBtn);

retrieveRecords();