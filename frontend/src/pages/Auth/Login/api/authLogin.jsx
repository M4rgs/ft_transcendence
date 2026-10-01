
import React from "react";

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
    // console.log(data.message);
    // console.log(data.role);
    return data;
}