import { MapPin, Plus, Camera, X, Upload, Home, FileText } from "lucide-react";
import { SectionTitle } from "../components/SectionTitle";
import { urgencyOptions } from "../constants/bookingData";

export function LocationStep({ form, update, profile }) {
    
    const addressOptions = [
      ["Home", "23 Rue Abdelkrim El Khattabi", Home],
      ["Work", profile.location, FileText],
      ["Other", "Choose another location", MapPin],
    ];

    const addressValues = {
      Home: "23 Rue Abdelkrim El Khattabi, Maarif",
      Work: profile.location,
    };

    const { addressType, location, description, urgency, photoCount } = form;

  return (
    <div className="space-y-7">
      <SectionTitle
        icon={MapPin}
        title="Service location and job details"
        subtitle="Help the worker prepare and reach the correct address."
      />

      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="text-xs font-bold text-slate-700">Choose a saved address</div>
          <button
            onClick={() => update({ addressType: "Other", location: "" })}
            className="flex items-center gap-1 text-[10px] font-bold text-teal-700"
          >
            <Plus size={12} />
            Add address
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {addressOptions.map(([type, address, AddressIcon]) => (
            <button
              key={type}
              onClick={() =>
                update({
                  addressType: type,
                  ...(addressValues[type] ? { location: addressValues[type] } : {}),
                })
              }
              className={`rounded-2xl border p-4 text-left ${
                addressType === type ? "border-teal-400 bg-teal-50" : "border-slate-200 bg-white"
              }`}
            >
              <AddressIcon
                size={16}
                className={addressType === type ? "text-teal-700" : "text-slate-400"}
              />
              <div className="mt-3 text-xs font-bold">{type}</div>
              <p className="mt-1 text-[10px] leading-4 text-slate-400">{address}</p>
            </button>
          ))}
        </div>
      </div>

      <label className="block text-xs font-bold text-slate-700">
        Full service address <span className="text-red-500">*</span>
        <div className="relative mt-2">
          <MapPin
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={location}
            onChange={(e) => update({ location: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-3 text-sm font-normal outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </label>

            {/* MAP HNA MN 3ND HAJJi */}

      <label className="block text-xs font-bold text-slate-700">
        Describe the work <span className="text-red-500">*</span>
        <textarea
          value={description}
          onChange={(e) => update({ description: e.target.value })}
          rows={5}
          maxLength={500}
          placeholder="Explain the issue, where it is located and anything the worker should know."
          className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal leading-6 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
        />
        <span className="mt-1 flex justify-between text-[10px] font-normal text-slate-400">
          <span>Minimum 20 characters</span>
          <span>{description.length}/500</span>
        </span>
      </label>

      <div>
        <div className="mb-2 text-xs font-bold text-slate-700">Urgency</div>
        <div className="grid grid-cols-3 gap-2">
          {urgencyOptions.map(([title, note]) => (
            <button
              key={title}
              onClick={() => update({ urgency: title })}
              className={`rounded-xl border p-3 text-left ${
                urgency === title ? "border-teal-400 bg-teal-50" : "border-slate-200 bg-white"
              }`}
            >
              <div className="text-xs font-bold text-slate-700">{title}</div>
              <div className="mt-1 text-[9px] text-slate-400">{note}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700">Add photos</div>
            <p className="mt-1 text-[10px] text-slate-400">
              Optional · Help the worker understand the issue
            </p>
          </div>
          {photoCount > 0 && (
            <button
              onClick={() => update({ photoCount: 0 })}
              className="text-[10px] font-bold text-red-500"
            >
              Remove all
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {Array.from({ length: photoCount }).map((_, index) => (
            <div key={index} className="relative aspect-square rounded-xl bg-slate-100">
              <div className="flex h-full items-center justify-center">
                <Camera size={20} className="text-slate-400" />
              </div>
              <button
                onClick={() => update({ photoCount: Math.max(0, photoCount - 1) })}
                className="absolute right-1 top-1 rounded-full bg-white p-1 text-slate-500 shadow"
              >
                <X size={10} />
              </button>
            </div>
          ))}
          {photoCount < 4 && (
            <button
              onClick={() => update({ photoCount: photoCount + 1 })}
              className="flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-teal-300 hover:bg-teal-50"
            >
              <Upload size={18} />
              <span className="mt-1 text-[9px] font-semibold">Add photo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}