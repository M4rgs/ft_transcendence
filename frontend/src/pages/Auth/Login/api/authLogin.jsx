
import React from "react";

export async function Resetpass(password) {

    const res = await fetch("/api/auth/forgot-pass/reset-passwrod",{

        method: "POST",
        headers:{
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
            password,
        }),
    })

    const data = await res.text();

    if(!res.ok)
        throw new Error(data.message);
    return data;
}


export async function ForgotpassVerif(email, code){

    const res  = await fetch ("/api/auth/forgot-pass/verification", {

        method: "POST",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({
            email,
            code
        }),
    })

    const data = await res.json();

    if(!res.ok)
        throw new Error(data.message);

    return data;
}

export async function Forgotpass(email){

    const res  = await fetch ("/api/auth/forgot-pass", {

        method: "POST",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({
            email,
        }),
    })

    const data = await res.json();

    if(!res.ok)
        throw new Error(data.message);

    return data;
}


export default async function login (email, password){

    const res = await fetch("/api/auth/login",{

        method: "POST",

        headers: {
            "Content-type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            email,
            password
        }),
    })

    const data = await res.json();

    if (!res.ok){
        throw new Error(data.message)
    }
    return data;
}

export async function verifyLogin(challengeId, code) {
    const response = await fetch("/api/auth/login/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ challengeId, code })
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || "Unable to verify your sign-in.");
    }
    return data;
}
