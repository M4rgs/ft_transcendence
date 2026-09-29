
import React from "react";

export default async function login (email, password){

    const res = await fetch("http://localhost:8080/api/auth/login",{

        method: "POST",

        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({
            email,
            password
        }),
    })

    const data = await res.json();

    if (!res.ok){
        throw new Error(data.message || "Login failed")
    }

    return data;
}