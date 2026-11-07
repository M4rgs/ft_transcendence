import {useRef, useState} from 'react';

export const handleAvatarChange = async (e, updateProfile) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
        const res = await fetch("/api/worker/profile/changepfp", {
            method: "POST",
            body: formData,
            credentials: "include"
        });

        if (!res.ok)
            throw new Error(await res.text());

        const filename = await res.text();
        updateProfile({ avatar: filename });
    }
    catch (err) {
        console.error("Avatar upload failed:", err);
    }

    e.target.value = "";
};