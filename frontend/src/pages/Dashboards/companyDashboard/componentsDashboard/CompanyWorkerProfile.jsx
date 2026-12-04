import WorkerProfile from "../../customerDashboard/ViewProfile/WorkerProfile";
import { normalizeWorker } from "../../customerDashboard/services/workerService";

export default function CompanyWorkerProfile({ profile, onBack, onBook, onChat }) {
  const worker = {
    ...normalizeWorker(profile),
    reliability: profile.reliability,
    portfolio: (profile.portfolio ?? []).filter((image) => image.imagePath).map((image, index) => ({
      id: image.id,
      title: `Portfolio photo ${index + 1}`,
      image: `/api/worker/profile/portfolio/${profile.id}/${encodeURIComponent(image.imagePath.split("/").pop())}`,
    })),
  };

  return <WorkerProfile worker={worker} companyView onBack={onBack} onBook={onBook} onChat={onChat} />;
}
