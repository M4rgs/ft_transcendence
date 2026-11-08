import { useState, useEffect } from "react";

export function getPortfolio() {
    const [portfolio, setPortfolio] = useState([]);

    useEffect(() => {
        fetch("/api/worker/profile/portfolio", {
            credentials: "include"
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch portfolio");
                return res.json();
            })
            .then(data => setPortfolio(data))
            .catch(error => console.error(error));
    }, []);

    return [portfolio, setPortfolio];
}

export const handlePortfolioUpload = async (e, setPortfolio) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
        const res = await fetch("/api/worker/profile/portfolio", {
            method: "POST",
            credentials: "include",
            body: formData
        });

        if (!res.ok)
            throw new Error("Upload failed");

        const data = await res.json();
        setPortfolio(prev => [...prev, data]);

    } catch (err) {
        console.error("Portfolio upload error:", err);
    }

    e.target.value = "";
};

export const handlePortfolioDelete = async (id, setPortfolio) => {
    try {
        const res = await fetch(`/api/worker/profile/portfolio/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        if (!res.ok)
            throw new Error("Delete failed");

        setPortfolio(prev => prev.filter(image => image.id !== id));
    } catch (err) {
        console.error("Portfolio delete error:", err);
    }
};
