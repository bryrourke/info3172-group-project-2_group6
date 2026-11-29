import { addVolunteer } from "./database.js";


const form = document.getElementById("registration-form");

console.log(form);

//form handler
const handleSubmit= async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    console.log(data);

    const addSuccessful = await addVolunteer(data);
    console.log("add successful: " + addSuccessful);

    event.target.reset();
}

form.addEventListener("submit", handleSubmit);
