
package app.service;

import app.dto.ProjectRequest;
import app.entity.Project;
import app.repository.CompanyRepository;
import app.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final CompanyRepository companyRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            CompanyRepository companyRepository) {
        this.projectRepository = projectRepository;
        this.companyRepository = companyRepository;
    }

    public Project createProject(Long companyId, ProjectRequest request) {

        if (!companyRepository.existsById(companyId)) {
            throw new IllegalArgumentException("Company not found");
        }

        Project project = new Project();

        project.setCompanyId(companyId);
        project.setName(request.getName());
        project.setDescription(request.getDescription());
        project.setLocation(request.getLocation());
        project.setCategory(request.getCategory());
        project.setBudget(request.getBudget());
        project.setProgress(request.getProgress());

        project.setStatus(
            request.getProgress() == 100
                ? "COMPLETED"
                : request.getStatus()
        );

        return projectRepository.save(project);
    }

    public List<Project> getCompanyProjects(Long companyId) {
        return projectRepository.findByCompanyId(companyId);
    }

    public Optional<Project> getProject(Long projectId, Long companyId) {
        return projectRepository.findByIdAndCompanyId(projectId, companyId);
    }

    public Optional<Project> updateProject(
            Long projectId,
            Long companyId,
            ProjectRequest request) {

        return projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .map(project -> {
                    project.setName(request.getName());
                    project.setDescription(request.getDescription());
                    project.setLocation(request.getLocation());
                    project.setCategory(request.getCategory());
                    project.setBudget(request.getBudget());
                    project.setProgress(request.getProgress());

                    project.setStatus(
                        request.getProgress() == 100
                            ? "COMPLETED"
                            : request.getStatus()
                    );

                    return projectRepository.save(project);
                });
    }

    public boolean deleteProject(Long projectId, Long companyId) {
        return projectRepository
                .findByIdAndCompanyId(projectId, companyId)
                .map(project -> {
                    projectRepository.delete(project);
                    return true;
                })
                .orElse(false);
    }

    public long countCompanyProjects(Long companyId) {
        return projectRepository.countByCompanyId(companyId);
    }
}
