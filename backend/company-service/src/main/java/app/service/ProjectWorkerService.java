package app.service;

import app.client.WorkerClient;
import app.dto.PlatformWorkerResponse;
import app.dto.ProjectWorkerResponse;
import app.entity.ProjectWorker;
import app.repository.ProjectRepository;
import app.repository.ProjectWorkerRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ProjectWorkerService {

    private final ProjectRepository projectRepository;
    private final ProjectWorkerRepository assignmentRepository;
    private final WorkerClient workerClient;

    public ProjectWorkerService(
            ProjectRepository projectRepository,
            ProjectWorkerRepository assignmentRepository,
            WorkerClient workerClient) {
        this.projectRepository = projectRepository;
        this.assignmentRepository = assignmentRepository;
        this.workerClient = workerClient;
    }

    public ProjectWorker assignWorker(Long companyId, Long projectId, Long workerId) {
        if (!projectRepository.existsByIdAndCompanyId(projectId, companyId)) {
            throw new ProjectNotFoundException();
        }

        if (!workerClient.isVerifiedWorker(workerId)) {
            throw new WorkerNotEligibleException();
        }

        if (assignmentRepository.existsByProjectIdAndWorkerId(projectId, workerId)) {
            throw new DuplicateAssignmentException();
        }

        try {
            return assignmentRepository.saveAndFlush(
                    new ProjectWorker(companyId, projectId, workerId));
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateAssignmentException();
        }
    }

    public List<ProjectWorkerResponse> getProjectWorkers(Long companyId, Long projectId) {
        if (!projectRepository.existsByIdAndCompanyId(projectId, companyId)) {
            throw new ProjectNotFoundException();
        }

        List<ProjectWorker> assignments =
                assignmentRepository.findByProjectIdAndCompanyIdOrderByHiredAtDesc(
                        projectId, companyId);

        if (assignments.isEmpty()) {
            return List.of();
        }

        Map<Long, PlatformWorkerResponse> workersById = getWorkersForAssignments(assignments);

        return assignments.stream()
                .map(assignment -> new ProjectWorkerResponse(
                        assignment,
                        workersById.get(assignment.getWorkerId())))
                .toList();
    }

    private Map<Long, PlatformWorkerResponse> getWorkersForAssignments(
            List<ProjectWorker> assignments) {

        Set<Long> remainingIds = assignments.stream()
                .map(ProjectWorker::getWorkerId)
                .collect(Collectors.toSet());

        Map<Long, PlatformWorkerResponse> workersById = new HashMap<>();

        int page = 0;
        int totalPages;

        do {
            var response = workerClient.getVerifiedWorkers(page, 100);

            for (PlatformWorkerResponse worker : response.getContent()) {
                if (remainingIds.contains(worker.getId())) {
                    workersById.put(worker.getId(), worker);
                }
            }

            remainingIds.removeAll(workersById.keySet());

            totalPages = response.getTotalPages();
            page++;

        } while (!remainingIds.isEmpty() && page < totalPages);

        return workersById;
    }

    public boolean removeWorker(Long companyId, Long projectId, Long workerId) {
        return assignmentRepository
                .findByProjectIdAndWorkerIdAndCompanyId(projectId, workerId, companyId)
                .map(assignment -> {
                    assignmentRepository.delete(assignment);
                    return true;
                })
                .orElse(false);
    }

    public long countHiredWorkers(Long companyId) {
        return assignmentRepository.countDistinctWorkersByCompanyId(companyId);
    }

    public void deleteProjectAssignments(Long companyId, Long projectId) {
        assignmentRepository.deleteByProjectIdAndCompanyId(projectId, companyId);
    }

    public static class ProjectNotFoundException extends RuntimeException {}
    public static class WorkerNotEligibleException extends RuntimeException {}
    public static class DuplicateAssignmentException extends RuntimeException {}
}