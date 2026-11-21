
import axios from "axios";

const API_URL = "/api/auth";

export const sendEmailOtp = async (email) => {
    const response = await axios.post(
        `${API_URL}/email/send-otp`,
        { email }
    );

    return response.data;
};

export const verifyEmailOtp = async (email, code) => {
    const response = await axios.post(
        `${API_URL}/email/verify-otp`,
        { email, code }
    );

    return response.data;
};

export const registerUser = async (data, token) => {
    const response = await axios.post(
        `${API_URL}/register`,
        data,
        {
            headers: {
                "X-Registration-Token": token
            }
        }
    );

    return response.data;
};
