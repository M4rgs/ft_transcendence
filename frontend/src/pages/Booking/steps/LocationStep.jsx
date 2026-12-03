
import { useRef, useState } from "react";
import { MapPin, Plus, X, Upload } from "lucide-react";
import SectionTitle from "../../../components/common/SectionTitle";
import { urgencyOptions } from "../constants/bookingData";
import { deleteBookingPhoto, uploadBookingPhotos } from "../apis/bookApi";

export function LocationStep({
  form, update, role, location, savedAddresses, selectedAddress, addressLoadError,
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const addressInput = useRef(null);

  const { description, urgency, photos = [] } = form;

  const addPhotos = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";

    const validFiles = selectedFiles.filter(
      (file) => file.type.startsWith("image/") && file.size <= 5 * 1024 * 1024
    );
    const availableSlots = 4 - photos.length;
    const files = validFiles.slice(0, availableSlots);

    if (validFiles.length !== selectedFiles.length || files.length !== validFiles.length)
      setPhotoError("Choose up to 4 images, each no larger than 5 MB.");
    else
      setPhotoError("");

    if (files.length === 0)
      return;

    const newPhotos = files.map((file) => ({
      preview: URL.createObjectURL(file),
      uploading: true,
    }));
    const pendingPhotos = [...photos, ...newPhotos];
    update({ photos: pendingPhotos });
    setIsUploading(true);

    try {
      const uploadIds = await uploadBookingPhotos(files);
      if (uploadIds.length !== files.length)
        throw new Error("The server did not confirm every photo upload.");

      update({
        photos: pendingPhotos.map((photo, index) => (
          index < photos.length
            ? photo
            : { ...photo, uploadId: uploadIds[index - photos.length], uploading: false }
        )),
      });
    } catch (error) {
      newPhotos.forEach((photo) => URL.revokeObjectURL(photo.preview));
      update({ photos });
      setPhotoError(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = async (index) => {
    const photo = photos[index];
    setPhotoError("");

    try {
      await deleteBookingPhoto(photo.uploadId);
      URL.revokeObjectURL(photo.preview);
      update({ photos: photos.filter((_, i) => i !== index) });
    } catch (error) {
      setPhotoError(error.message);
    }
  };

  const removeAllPhotos = async () => {
    setPhotoError("");
    const results = await Promise.allSettled(
      photos.map((photo) => deleteBookingPhoto(photo.uploadId))
    );
    const remainingPhotos = photos.filter(
      (_, index) => results[index].status === "rejected"
    );

    photos
      .filter((_, index) => results[index].status === "fulfilled")
      .forEach((photo) => URL.revokeObjectURL(photo.preview));
    update({ photos: remainingPhotos });

    if (remainingPhotos.length > 0)
      setPhotoError("Some photos could not be removed. Please try again.");
  };

  return (
    <div className="space-y-7">
      <SectionTitle
        icon={MapPin}
        title="Service location and job details"
        subtitle="Help the worker prepare and reach the correct address."
      />

      {role === "customer" && (!savedAddresses || savedAddresses.length > 0) && (
        <div>
          {savedAddresses?.length > 0 ? (
            <>
              <div className="mb-3 flex items-center justify-between">
                <div className="text-xs font-bold text-slate-700">Choose a saved address</div>
                <button
                  type="button"
                  onClick={() => {
                    update({ addressSelection: null });
                    addressInput.current?.focus();
                  }}
                  className="flex items-center gap-1 text-xs font-bold text-teal-700"
                >
                  <Plus size={14} />
                  Use a new address
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {savedAddresses.map((address) => {
                  const selected = selectedAddress?.id === address.id;
                  return (
                    <button
                      type="button"
                      key={address.id}
                      aria-pressed={selected}
                      onClick={() => update({ addressSelection: address.id })}
                      className={`min-w-0 rounded-2xl border p-4 text-left ${
                        selected ? "border-teal-400 bg-teal-50" : "border-slate-200 bg-white"
                      }`}
                    >
                      <MapPin size={16} className={selected ? "text-teal-700" : "text-slate-400"} />
                      <div className="mt-3 flex flex-wrap items-center gap-x-2 text-xs font-bold">
                        {address.label}
                        {address.isDefault && <span className="text-[10px] text-teal-700">Default</span>}
                      </div>
                      <p className="mt-1 break-words text-xs leading-4 text-slate-600">{address.location}</p>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p role="status" className="text-xs text-slate-500">
              {addressLoadError
                ? "Couldn’t load saved addresses. You can enter the service address below."
                : "Loading saved addresses…"}
            </p>
          )}
        </div>
      )}

      <label className="block text-xs font-bold text-slate-700">
        Full service address <span className="text-red-500">*</span>
        <div className="relative mt-2">
          <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={addressInput}
            value={selectedAddress ? location : form.manualAddress}
            placeholder="Street address, neighborhood, city"
            onChange={(e) => update({ addressSelection: null, manualAddress: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-3 text-sm font-normal outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </label>

      {/* MAP HNA MN 3ND HAJJI */}

      <label className="block text-xs font-bold text-slate-700">
        Describe the work <span className="text-red-500">*</span>
        <textarea
          value={description || ""}
          onChange={(e) => update({ description: e.target.value })}
          rows={5}
          maxLength={500}
          placeholder="Explain the issue, where it is located and anything the worker should know."
          className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal leading-6 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
        />
        <span className="mt-1 flex justify-between text-[10px] font-normal">
          <span className="text-slate-400">Minimum 20 characters</span>
          <span className={(description || "").length < 20 ? "text-red-500" : "text-green-500"}>
            {(description || "").length}/500
          </span>
        </span>
      </label>

      <div>
        <div className="mb-2 text-xs font-bold text-slate-700">Urgency</div>
        <div className="grid grid-cols-3 gap-2">
          {urgencyOptions.map(([title, note]) => (
            <button
              type="button"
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

     {role === "customer" && <div>
        <div className="mb-2 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700">Add photos</div>
            <p className="mt-1 text-[10px] text-slate-400">
              Optional · Maximum 4 photos, 5 MB each
            </p>
          </div>
          {photos.length > 0 && (
            <button
              type="button"
              onClick={removeAllPhotos}
              disabled={isUploading}
              className="text-[10px] font-bold text-red-500 disabled:opacity-50"
            >
              Remove all
            </button>
          )}
        </div>

        {photoError && <p className="mb-2 text-[10px] text-red-500">{photoError}</p>}

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <div key={photo.preview} className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
              <img src={photo.preview} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
              {photo.uploading && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-[10px] text-white">
                  Uploading...
                </span>
              )}
              <button
                type="button"
                onClick={() => removePhoto(index)}
                disabled={isUploading}
                className="absolute right-1 top-1 rounded-full bg-white p-1 text-slate-500 shadow"
              >
                <X size={10} />
              </button>
            </div>
          ))}

          {photos.length < 4 && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-teal-300 hover:bg-teal-50">
              <Upload size={18} />
              <span className="mt-1 text-[9px] font-semibold">Add photo</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={isUploading}
                onChange={addPhotos}
              />
            </label>
          )}
        </div>
      </div>} 
    </div>
  );
}
