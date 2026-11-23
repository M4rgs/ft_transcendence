
import { useState, useRef } from "react";
import {Save, ShieldCheck, Edit3, Check, Upload, Image, X, Eye, ArrowUp, ArrowDown, Pencil} from "lucide-react";

export const Button = ({children,primary,onClick,danger}) => 
(
  <button onClick={onClick} className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${primary?'bg-amber-700 text-white hover:bg-amber-800':danger?'bg-red-50 text-red-600':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{children}</button>
);



export function ProfileForm({title, fields, values, endpoint, fieldKeys, setProfile})
{
    const [formValues, setFormValues] = useState(values.map(String));
    const [savedValues, setSavedValues] = useState(values.map(String));
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    
    async function handleSave()
    {
        setSaving(true);
        setError("");

        const data = {};

        fieldKeys.forEach((key, i) => {
            data[key] = formValues[i];
        });

        try {
            const response = await fetch(endpoint, {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error("Failed to save changes");
            }

            const updatedValues = {};

            fieldKeys.forEach((key, i) => {
              const value = formValues[i];
            
            
                if (key === "yearsofExperience") 
                    updatedValues.experienceTime = Number(value);

                else if (key === "serviceArea")
                    updatedValues.location = value;

                else
                    updatedValues[key] = value;
            });

            setProfile(prev => ({...prev, ...updatedValues}));

            setSavedValues([...formValues]);
            setEditing(false);
        } 
        catch (err) {
            setError(err.message);
        } 
        finally {
            setSaving(false);
        }
    }

    function handleCancel()
    {
        setFormValues([...savedValues]);
        setEditing(false);
        setError("");
    }

    function renderField(x, i) {
      const isExperience = fieldKeys[i] === "yearsofExperience";
      const isProfession = fieldKeys[i] === "profession";
      const isFirstName = fieldKeys[i] === "firstname";
      const isEmail = fieldKeys[i] === "email";
      const isLastName = fieldKeys[i] === "lastname";
        
      const isReadOnly = !editing || isFirstName || isLastName || isEmail;
        
      if (isProfession && editing) {
        return (
          <select
            value={formValues[i]}
            onChange={e =>
              setFormValues(prev =>
                prev.map((v, index) =>
                  index === i ? e.target.value : v
                )
              )
            }
            className="block w-full rounded-xl px-3 py-2.5 mt-1 text-xs bg-white border border-amber-300"
            required
          >
            <option value="">Select profession...</option>
            <option value="Electrician">Electrician</option>
            <option value="Plumber">Plumber</option>
            <option value="Painter">Painter</option>
            <option value="Mason">Mason</option>
            <option value="Carpenter">Carpenter</option>
            <option value="Welder">Welder</option>
            <option value="Other">Other</option>
          </select>
        );
      }
    
      return (
        <input
          type={isExperience && editing ? "number" : "text"}
          min={isExperience && editing ? 0 : undefined}
          value={isExperience && !editing ? (formValues[i] !== "" ? `${formValues[i]} years` : "") : formValues[i]}
          readOnly={isReadOnly}
          onChange={e =>
            setFormValues(prev =>
              prev.map((v, index) =>
                index === i ? e.target.value : v
              )
            )
          }
          className={`block w-full rounded-xl px-3 py-2.5 mt-1 text-xs font-normal outline-none ${
            isReadOnly ? "bg-slate-50 border border-transparent text-gray-500 cursor-not-allowed" : "bg-white border border-amber-300 focus:ring-2 focus:ring-amber-100"
          }`}
        />
      );


    }   


    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm">{title}</h3>

                {editing ? (
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={handleCancel} className="text-xs text-slate-500">
                            Cancel
                        </button>
                        <button type="button" onClick={handleSave} disabled={saving} className="flex items-center gap-1 text-xs text-amber-700 font-semibold">
                            <Save size={14}/>
                            {saving ? "Saving..." : "Save"}
                        </button>
                    </div>
                ) : (
                    <button type="button" onClick={() => setEditing(true)} className="text-slate-400 hover:text-amber-700">
                        <Edit3 size={14}/>
                    </button>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
                {fields.map((x, i) => (
                    <label
                        key={x}
                        className="text-[10px] font-bold text-slate-500"
                    >
                        {x}
                        {renderField(x, i)}
                    </label>
                ))}
            </div>

            {error && (<p className="text-xs text-red-500 mt-3">{error}</p>)}
        </div>
    );
}