
package app.service;

import app.repository.JobsRepository;
import app.entity.Jobs;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class JobsService {

    private final JobsRepository jobsRepository;

    public JobsService(JobsRepository jobsRepository) {
        this.jobsRepository = jobsRepository;
    }

    public Map<String, Object> getYearlyJobs(Long workerId, int year) {

        List<Object[]> results = jobsRepository.getMonthlyJobs(workerId, year);

        String[] months = {
            "January", "February", "March", "April",
            "May", "June", "July", "August",
            "September", "October", "November", "December"
        };

        List<Map<String, Object>> monthlyJobs = new ArrayList<>();

        for (int i = 1; i <= 12; i++) {

            Map<String, Object> month = new HashMap<>();

            month.put("month", months[i - 1]);
            month.put("pending", 0L);
            month.put("accepted", 0L);
            month.put("inProgress", 0L);
            month.put("newRequest", 0L);
            month.put("cancelled", 0L);
            month.put("noShow", 0L);
            month.put("completed", 0L);

            for (Object[] row : results) {

                int monthNumber = ((Number) row[0]).intValue();

                if (monthNumber == i) {

                    String status = (String) row[1];
                    Long count = (Long) row[2];

                    switch (status) {
                        case "PENDING":
                            month.put("pending", count);
                            break;
                            
                        case "ACCEPTED":
                            month.put("accepted", count);
                            break;

                        case "IN-PROGRESS":
                            month.put("inProgress", count);
                            break;

                        case "NEW-REQUEST":
                            month.put("newRequest", count);
                            break;

                        case "CANCELLED":
                            month.put("cancelled", count);
                            break;

                        case "NO-SHOW":
                            month.put("noShow", count);
                            break;

                        case "COMPLETED":
                            month.put("completed", count);
                            break;
                    }
                }
            }

            monthlyJobs.add(month);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("year", year);
        response.put("monthlyJobs", monthlyJobs);

        return response;
    }

    public Jobs addJobs(Long workerId, Long clientId, String jobStatus) {

        Jobs job = new Jobs();

        job.setWorkerId(workerId);
        job.setClientId(clientId);
        job.setJobStatus(jobStatus);
        job.setCreatedAt(java.time.LocalDateTime.now());

        if ("COMPLETED".equals(jobStatus)) {
            job.setDoneAt(java.time.LocalDateTime.now());
        }

        return jobsRepository.save(job);
    }
}
