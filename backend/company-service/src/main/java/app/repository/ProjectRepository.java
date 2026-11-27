
package app.repository;

import app.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    // Get all projects belonging to one company
    List<Project> findByCompanyId(Long companyId);

    // Get one project only if it belongs to the company
    Optional<Project> findByIdAndCompanyId(Long id, Long companyId);

    // Count projects belonging to one company
    long countByCompanyId(Long companyId);

    boolean existsByIdAndCompanyId(Long id, Long companyId);
}
