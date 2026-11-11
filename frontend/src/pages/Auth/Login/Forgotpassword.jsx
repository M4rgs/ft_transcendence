import { use, useState } from "react";
import { AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import { Input } from "./Login";
import NumberBox from "./NumberBox";
import { Forgotpass } from "./api/authLogin"


export default function Forgotpassword (){
    const [Email, setEmail ] = useState("");
    const [Error, setError ] = useState("");
    const [Succ, setSucc ] = useState("");
    const [showBox, setShowBox ] = useState(false);
    const navigate = useNavigate();

    const ShowError = (message) => {

        setError(message);

        setTimeout(() => {
            setError("");
        }, 6000);

    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        // if (Email !== "") 
        //     setShowBox(true);
        // else {
        //     ShowError("please Enter your email to send you a verification code")
        //     return ;
        // }

        if (Email === "") {
            ShowError("please Enter your email to send you a verification code")
            return ;
        }

        try {

            const data = await Forgotpass(Email);
            setShowBox(true); // mali radi trje3 response and the code get send to the email and white for the box code
            setSucc(data.message);
            console.log("email send successful", data);

        } catch (error) {
            setShowBox(false);
            // console.log(error.message)
            setError(error.message);
        }
    }


    return (
        <div className="min-h-screen bg-slate-50 flex">
            <div className="grid min-h-screen w-full lg:grid-cols-[30%_70%]">
                <SignupSidebar  role="Login" />
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                    <div className="w-full max-w-lg ">
                        <div className="mb-8 text-center"> 
                            <h2 className="text-2xl font-bold text-slate-900 mb-1" > MOQAF </h2> 
                            <p className="text-slate-500 text-sm"> Forgot Password ? </p>
                        </div>
                        <div className="mb-8 text-center">
                            <p className="text-slate-600 text-sm">  Enter your email and we'll send you a verification code. </p>
                        </div>
                        <form 
                            className="flex flex-col gap-4 "
                            
                        >
                            <Input lable="Email" type="email" placeholder="tiger@example.com" value={Email} onChange={setEmail} />
                            {Error && (
                                <p className="text-sm text-red-600 mb-4">{Error}</p>
                            )}
                            {Succ && (
                                <p className="text-sm text-green-600 mb-4">{Succ}</p>
                            )}
                            <button  onClick={handleSubmit} type="submit" className="mb-4 w-full button button--primary !font-semibold" > Send verification code </button>
                        </form>
                        <p className="text-center text-sm text-slate-500 mt-2">
                            <button type="button" onClick={() => navigate("/AuthPage/login") } className="!text-teal-700 font-semibold hover:text-teal-800 hover:underline" > Back to login </button> 
                        </p>
                    </div>
                </div>
            </div>
            <AnimatePresence>
                {showBox && (
                    <NumberBox 
                    email={Email}
                    onclose={() => setShowBox(false)}/>
                )}
            </AnimatePresence>
        </div>

    );
}