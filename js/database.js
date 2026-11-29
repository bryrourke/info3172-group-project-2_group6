import { db } from "./firebase-config.js";
import { ref, set, get, query, orderByChild, equalTo, remove } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

const emailExists = async (email) => {
    const volunteersRef = ref(db, "volunteers");
    const q = query(volunteersRef, orderByChild("email"), equalTo(email));
    console.log(q);

    const snapshot = await get(q);
    if(snapshot.exists()) {
        console.log("snapshot exists");
        return true;
    }
    else {
        return false;
    }
}

//add volunteer record
export const addVolunteer = async (volunteerInfo) => {

    //check if email address is already registered
    if(await emailExists(volunteerInfo.email)) {
        return false;
    }

    const userID = volunteerInfo.firstName.slice(0, 1)
            + volunteerInfo.lastName.slice(0, 1)
            + String(Math.ceil(Math.random() * 10000)).padStart(5, "0");
    console.log(userID)

    await set(ref(db, "volunteers/" + userID), {
        volunteerID: userID,
        ...volunteerInfo,
        status: "active"
    });

    return true;
};


//remove volunteer record
export const removeVolunteer = async (volunteerID) => {
    const volunteerRef = ref(db, `volunteers/${volunteerID}`);

    await remove(volunteerRef);
    console.log("removal successful");

};


//edit volunteer record
export const editRecord = async (volunteerInfo) => {
    const volunteerRef = ref(db, `volunteers/${volunteerInfo.volunteerID}`);

    await set(volunteerRef, volunteerInfo);
};


//retrieve record
export const retrieveRecord = (volunteerID) => {

};