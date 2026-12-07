import { useEffect, useState } from "react";
import { Check, Edit3, ShieldCheck, X, Home, Plus, MapPin, AlertCircle } from "lucide-react";
import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import Field from "../../../../components/common/Field";
import customerService from "../services/customerService";
import API_ENDPOINTS from "../Api/endpoints";
import defaultAvatar from "../../../../assets/images/default.jpg";
import ChangePassword from "./ChangePassword";



// Create an independent copy so editing the draft
// does not directly modify the original data.
const cloneProfile = (profile) => {
  
    if (!profile) 
      return null;
  
  
    return {
      ...profile,
      personalInfo: { ...(profile.personalInfo || {}) },
      addresses: (profile.addresses || []).map((address) => ({ ...address })),
      preferences: { ...(profile.preferences || {}) },
      stats: { ...(profile.stats || {}) },
    };
};

const formatMemberSince = (date) => {
  
    if (!date) 
      return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en", {
      month: "long",
      year: "numeric",
    });
};

function ProfilePage({ startEditing, onEditingHandled, customerProfile, onProfileUpdated }) {
  
  const [saved, setSaved] = useState(() =>
    cloneProfile(customerProfile)
  );

  
  const [draft, setDraft] = useState(() =>
    cloneProfile(customerProfile)
  );

  
  const [editing, setEditing] = useState(startEditing);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const customerPhoto = saved.personalInfo.photo ? saved.personalInfo.photo
    : defaultAvatar;


  const MAX_ADDRESSES = 3;
  const completeAddressCount = saved?.addresses.filter(
    (address) => address.city?.trim() && address.street?.trim()
  ).length ?? 0;
  const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB

  const defaultAddress = draft?.addresses?.find(
    (address) => address.isDefault
  );

  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddress?.id || draft?.addresses?.[0]?.id || null
  );

  const selectedAddress =
    draft?.addresses?.find(
      (address) => address.id === selectedAddressId
    ) || defaultAddress || draft?.addresses?.[0];

  // Sync state whenever customerProfile prop updates from backend


    useEffect(() => {
      if (customerProfile) {
        const cloned = cloneProfile(customerProfile);
        setSaved(cloned);
        setDraft(cloned);
        const defaultAddr = customerProfile.addresses?.find((a) => a.isDefault);
        setSelectedAddressId(defaultAddr?.id || customerProfile.addresses?.[0]?.id || null);
      }
    }, [customerProfile]);

    // Handle a request to open the page directly in edit mode.
    useEffect(() => {
          if (startEditing) {
          setEditing(true);
          onEditingHandled();
          }
    }, [startEditing, onEditingHandled]);



    // Update personal information.
    const updatePersonalInfo = (key, value) => {
        setDraft((current) => ({
        ...current,
        personalInfo: {
            ...current.personalInfo,
            [key]: value,
        },
        }));
    };



    // Update the currently selected address.
    const updateAddress = (key, value) => {
        if (!selectedAddress) 
          return;

        setDraft((current) => ({
            ...current,
            addresses: current.addresses.map((address) =>
                address.id === selectedAddress.id
                ? { ...address, [key]: value }
                : address
            ),
        }));
    };




    // Update customer preferences.
    const updatePreference = (key, value) => {
        setDraft((current) => ({
        ...current,
        preferences: {
            ...current.preferences,
            [key]: value,
        },
        }));
    };



    // Add a new address to the draft.
    const addAddress = () => {
        const newAddress = {
            id: `address-${Date.now()}`,
            label: "Other",
            city: "",
            neighborhood: "",
            street: "",
            isDefault: false,
        };

        setDraft((current) => ({
            ...current,
            addresses: [...current.addresses, newAddress],
        }));

        setSelectedAddressId(newAddress.id);
        setEditing(true);
    };



    // Form validation.
    const errors = {
        firstName: !draft.personalInfo.firstName?.trim()
        ? "First name is required"
        : "",

        email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        draft.personalInfo.email || ""
        )
        ? "Enter a valid email"
        : "",
    };

    // Save changes to backend
    const save = async () => {

        if (errors.firstName || errors.email) 
          return;

        setSaving(true);
        setErrorMessage("");

        try {
            const payload = {
                personalInfo: {
                    firstName: draft.personalInfo.firstName,
                    lastName: draft.personalInfo.lastName,
                    phoneNumber: draft.personalInfo.phone,
                    preferredLanguage: draft.personalInfo.preferredLanguage,
                },

                addresses: draft.addresses.map((address) => ({
                    id: typeof address.id === "number" ? address.id : null,

                    label: address.label,
                    city: address.city,
                    neighborhood: address.neighborhood,
                    street: address.street,
                    isDefault: address.isDefault,
                })),

                preferences: {
                    emailNotifications: draft.preferences.emailNotifications,
                    bookingReminders: draft.preferences.bookingReminders,
                    messageNotifications: draft.preferences.messageNotifications,
                    promotionalNotifications: draft.preferences.promotionalNotifications,
                    preferredContactMethod: draft.preferences.preferredContactMethod,
                },
            };

            let resolved = saved;
            if (JSON.stringify(draft) !== JSON.stringify(saved)) {
                resolved = await customerService.updateProfile(payload);
                setSaved(cloneProfile(resolved));
                setDraft(cloneProfile(resolved));
            }

            if (photoFile) {
                const formData = new FormData();
                formData.append("file", photoFile);

                let filename;
                try {
                    ({ photo: filename } = await customerService.uploadAvatar(formData));
                } catch {
                    onProfileUpdated?.(resolved);
                    setErrorMessage("Profile details are saved. The photo could not be uploaded. Try saving again to retry the photo.");
                    return;
                }

                const photo = `${API_ENDPOINTS.CUSTOMER.AVATAR}/${encodeURIComponent(filename)}`;
                const profileWithPhoto = {
                    ...resolved,
                    personalInfo: { ...resolved.personalInfo, photo },
                };
                resolved = await customerService.getProfile().catch(() => profileWithPhoto);
            }

            setSaved(cloneProfile(resolved));
            setDraft(cloneProfile(resolved));

            setPhotoFile(null);
            setPhotoPreview(null);

            setEditing(false);
            setSuccess(true);

            if (onProfileUpdated) {
                onProfileUpdated(resolved);
            }

            window.setTimeout(() => setSuccess(false), 2600);
        } catch (err) {
            console.error("Failed to save profile changes:", err);
            const response = err.response?.data;
            const fieldError = Object.values(response?.validationErrors ?? {})[0];
            setErrorMessage(fieldError || response?.message || "Failed to save changes to the server. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    // Discard changes.
    const discardChanges = () => {

        setDraft(cloneProfile(saved));

        setPhotoFile(null);
        setPhotoPreview(null);

        const savedDefaultAddress = saved.addresses.find(
        (address) => address.isDefault
        );

        setSelectedAddressId(
        savedDefaultAddress?.id || saved.addresses[0]?.id || null
        );

        setEditing(false);
        setConfirmDiscard(false);
    };



    const personalInfo = saved.personalInfo;
    const [summary, setSummary] = useState(null);
    const [summaryError, setSummaryError] = useState(false);
    const [summaryAttempt, setSummaryAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        customerService.getProfileSummary(controller.signal)
            .then((data) => {
                if (!controller.signal.aborted) setSummary(data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setSummaryError(true);
            });
        return () => controller.abort();
    }, [summaryAttempt]);

    const preferenceFields = [
        {
        key: "emailNotifications",
        label: "Email notifications",
        },
        {
        key: "bookingReminders",
        label: "Booking reminders",
        },
        {
        key: "messageNotifications",
        label: "Message notifications",
        },
        {
        key: "promotionalNotifications",
        label: "Promotional notifications",
        },
    ];

    const summaryFields = summary ? [
        ["Total Bookings", summary.totalBookings],
        ["Completed", summary.completedBookings],
        ["Cancelled", summary.cancelledBookings],
        ["Total Spending", `${summary.totalSpending.toLocaleString()} ${summary.currency}`],
        ["Favorites", summary.favorites],
        ["Reviews", summary.reviews],
    ] : [];

    const handlePhotoChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        // Only accept images.
        if (!file.type.startsWith("image/")) {
            setErrorMessage("Please select a valid image.");
            event.target.value = "";
            return;
        }

        // Maximum file size: 2 MB.
        if (file.size > MAX_PHOTO_SIZE) {
            setErrorMessage("Image must be smaller than 2 MB.");
            event.target.value = "";
            return;
        }

        setErrorMessage("");
        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
    };

    const deleteAddress = (addressId) => {
        const remainingAddresses = draft.addresses.filter(
            (address) => address.id !== addressId
        );

        // If the deleted address was the default, assign a new default.
        if (
            draft.addresses.find((address) => address.id === addressId)?.isDefault &&
            remainingAddresses.length > 0
        ) {
            remainingAddresses[0].isDefault = true;
        }

        setDraft((prev) => ({
            ...prev,
            addresses: remainingAddresses,
        }));

        if (selectedAddressId === addressId) {
            setSelectedAddressId(remainingAddresses[0]?.id || null);
        }
    };

    if (!saved || !draft) {
      return null;
    }

  return (
    <div className="space-y-5">
      <PageHeader
        title={editing ? "Edit Customer Profile" : "My Profile"}
        subtitle="Your personal account, addresses and customer preferences."
        action={
          <div className="flex gap-2">
            {editing ? (
              <>
                <Button onClick={() => setConfirmDiscard(true)}>
                  Cancel
                </Button>

                <Button primary onClick={save} disabled={saving}>
                  {saving ? (
                    <span className="flex items-center gap-1.5">
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Saving...
                    </span>
                  ) : (
                    <>
                      <Check size={13} /> Save Changes
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button onClick={() => setEditing(true)}>
                <Edit3 size={13} /> Edit Profile
              </Button>
            )}
          </div>
        }
      />

      {/* Error message */}
      {errorMessage && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          Profile changes saved successfully.
        </div>
      )}

      {/* Profile header */}
      <div className="flex flex-col gap-5 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
        <div className="relative">
            <img
                src={photoPreview || customerPhoto}
                alt="Customer profile"
                className="h-24 w-24 rounded-full border-4 border-slate-700 object-cover"
            />

            {editing && (
                <>
                <label
                    htmlFor="profile-photo"
                    className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-teal-600 p-2 hover:bg-teal-700"
                >
                    <Edit3 size={13} />
                </label>

                <input
                    id="profile-photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                />
                </>
            )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 text-xl font-bold">
            {personalInfo.firstName} {personalInfo.lastName}

            {personalInfo.verified && (
              <ShieldCheck size={18} className="text-teal-400" />
            )}
          </div>

          <p className="mt-1 text-sm text-slate-400">
            Customer · {defaultAddress?.neighborhood || "No neighborhood"},{" "}
            {saved.defaultAddress?.City || "No city"}
          </p>

          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
            <span>Customer ID: {saved.id}</span>

            <span>
              Member since {formatMemberSince(personalInfo.memberSince)}
            </span>

            {personalInfo.verified && (
              <span className="text-emerald-300">
                Verified account
              </span>
            )}
          </div>
        </div>

        {/* Profile completion */}
        <div className="w-full sm:w-52">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">
              Profile completion
            </span>

            <b>{saved.profileCompletion}%</b>
          </div>

          <div className="mt-2 h-2 rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-teal-400 transition-all"
              style={{ width: `${saved.profileCompletion}%` }}
            />
          </div>

          <p className="mt-2 text-[10px] text-slate-400">
            {saved.profileCompletion === 100
              ? "Your profile is complete!"
              : completeAddressCount < MAX_ADDRESSES
                ? `${completeAddressCount} of ${MAX_ADDRESSES} complete addresses saved`
                : "Complete your profile to help workers serve you better."}
          </p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {/* Personal Information */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="text-sm font-bold">
              Personal Information
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="First name"
                value={
                  editing
                    ? draft.personalInfo.firstName
                    : saved.personalInfo.firstName
                }
                onChange={
                  editing
                    ? (value) => updatePersonalInfo("firstName", value)
                    : undefined
                }
                required
                error={editing ? errors.firstName : ""}
              />

              <Field
                label="Last name"
                value={
                  editing
                    ? draft.personalInfo.lastName
                    : saved.personalInfo.lastName
                }
                onChange={
                  editing
                    ? (value) => updatePersonalInfo("lastName", value)
                    : undefined
                }
                required
              />

              <Field
                label="Email address"
                value={
                  editing
                    ? draft.personalInfo.email
                    : saved.personalInfo.email
                }
                onChange={
                  editing
                    ? (value) => updatePersonalInfo("email", value)
                    : undefined
                }
                required
                error={editing ? errors.email : ""}
              />

              <Field
                label="Phone number"
                value={
                  editing
                    ? draft.personalInfo.phone
                    : saved.personalInfo.phone
                }
                onChange={
                  editing
                    ? (value) => updatePersonalInfo("phone", value)
                    : undefined
                }
                required
              />

              <Field
                label="Preferred language"
                value={
                  editing
                    ? draft.personalInfo.preferredLanguage
                    : saved.personalInfo.preferredLanguage
                }
                onChange={
                  editing
                    ? (value) =>
                        updatePersonalInfo("preferredLanguage", value)
                    : undefined
                }
              />

              <Field
                label="Profile photo"
                value={
                  saved.personalInfo.photo
                    ? "Profile image uploaded"
                    : "No profile image"
                }
              />
            </div>
          </div>

          {/* Addresses */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold">
                  Address & Locations
                </div>

                <p className="mt-1 text-[10px] text-slate-400">
                  Choose a service address separately for every booking.
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {Math.min(completeAddressCount, MAX_ADDRESSES)} of {MAX_ADDRESSES} complete addresses saved.
                  Each address needs a city and street to count toward profile completion.
                </p>
              </div>

               <Button
                    onClick={addAddress}
                    disabled={draft.addresses.length >= MAX_ADDRESSES}
                >
                    <Plus size={13} />
                    Add Address
                </Button>
            </div>

            {/* Selected address fields */}
            {selectedAddress && (
              <>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field
                    label="City"
                    value={selectedAddress.city}
                    maxlength="20"
                    onChange={
                      editing
                        ? (value) => updateAddress("city", value)
                        : undefined
                    }
                  />

                  <Field
                    label="Neighborhood"
                    maxlength="20"
                    value={selectedAddress.neighborhood}
                    onChange={
                      editing
                        ? (value) => updateAddress("neighborhood", value)
                        : undefined
                    }
                  />

                  <div className="sm:col-span-2">
                    <Field
                      label="Street / address"
                      maxlength="20"
                      value={selectedAddress.street}
                      onChange={
                        editing
                          ? (value) => updateAddress("street", value)
                          : undefined
                      }
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {draft.addresses.map((address) => {
                    const isSelected =
                      address.id === selectedAddress.id;

                    return (
                        <button
                            key={address.id}
                            type="button"
                            onClick={() => setSelectedAddressId(address.id)}
                            className={`relative rounded-xl border p-3 text-left transition ${
                                isSelected
                                ? "border-teal-200 bg-teal-50"
                                : "border-slate-100 hover:border-teal-200"
                            }`}
                        >
                            {/* Delete address */}
                            {editing && (
                                <span
                                    role="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteAddress(address.id);
                                    }}
                                    className="absolute right-2 top-2 rounded-full p-1
                                                text-slate-400 hover:bg-red-100 hover:text-red-600
                                                transition-colors"
                                    title="Delete address"
                                >
                                    <X size={13} />
                                </span>
                            )}

                            <div className="flex items-center gap-2 text-xs font-bold pr-5">
                                <Home size={13} />

                                {address.city || "Address not completed"}

                                {address.isDefault && (
                                    <span className="ml-auto text-[9px] font-medium text-teal-700">
                                        Default
                                    </span>
                                )}
                            </div>

                            <p className="mt-1 text-[10px] text-slate-500">
                                {[address.street, address.neighborhood].filter(Boolean).join(", ") ||
                                    "Address not completed"}
                            </p>
                        </button>
                    );
                })}
                </div>
              </>
            )}

            {!selectedAddress && (
              <p className="mt-4 text-xs text-slate-400">
                No saved addresses. Add an address to get started.
              </p>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Account Summary */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="text-sm font-bold">
              Account Summary
            </div>

            {summaryError ? (
              <div role="status" className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                Couldn’t load your account summary.
                <Button onClick={() => {
                  setSummaryError(false);
                  setSummaryAttempt((attempt) => attempt + 1);
                }}>
                  Try again
                </Button>
              </div>
            ) : !summary && (
              <p role="status" className="mt-3 text-xs text-slate-500">Loading account summary…</p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              {summaryFields.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-slate-50 p-3"
                >
                  <div className="text-lg font-bold">
                    {value}
                  </div>

                  <div className="text-[9px] text-slate-400">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Preferences */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="text-sm font-bold">
              Customer Preferences
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {preferenceFields.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center justify-between py-3 text-xs text-slate-600"
                >
                  {label}

                  <input
                    type="checkbox"
                    checked={Boolean(draft.preferences[key])}
                    onChange={(event) =>
                      updatePreference(key, event.target.checked)
                    }
                    disabled={!editing}
                    className="accent-teal-700"
                  />
                </label>
              ))}
            </div>

            <div className="mt-3">
              <Field
                label="Preferred contact method"
                value={
                  editing
                    ? draft.preferences.preferredContactMethod
                    : saved.preferences.preferredContactMethod
                }
                onChange={
                  editing
                    ? (value) =>
                        updatePreference("preferredContactMethod", value)
                    : undefined
                }
              />
            </div>
          </div>
        </div>
        <div className="xl:col-span-full">
          <ChangePassword />
        </div>
      </div>

      {/* Discard confirmation */}
      {confirmDiscard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
                <AlertCircle
                size={28}
                className="mx-auto text-amber-500"
                />
                <div className="mt-3 text-lg font-bold">
                Discard unsaved changes?
                </div>

                <p className="mt-2 text-xs text-slate-500">
                Your profile will return to the last saved version.
                </p>
                <div className="mt-5 flex justify-center gap-2">
                <Button onClick={() => setConfirmDiscard(false)}>
                    Keep Editing
                </Button>

                <Button danger onClick={discardChanges}>
                    Discard
                </Button>
                </div>
          </div>
        </div>
      )}

       {errorMessage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                        </div>

                        <h3 className="font-semibold text-gray-900">
                            Invalid Image
                        </h3>
                    </div>
                    <p className="mb-6 text-sm text-gray-600">
                        {errorMessage}
                    </p>
                    <button
                        onClick={() => setErrorMessage("")}
                        className="w-full rounded-lg bg-teal-600 px-4 py-2 !text-white hover:bg-teal-700"
                    >
                        Got it
                    </button>
                </div>
            </div>
        )}
    </div>
  );
}

export default ProfilePage;
