
package app.repository;

import app.entity.Project;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    // Get all projects belonging to one company
    List<Project> findByCompanyId(Long companyId);

    // Get one project only if it belongs to the company
    Optional<Project> findByIdAndCompanyId(Long id, Long companyId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Project p WHERE p.id = :id AND p.companyId = :companyId")
    Optional<Project> findOwnedProjectForUpdate(@Param("id") Long id, @Param("companyId") Long companyId);

    long countByCompanyIdAndArchivedAtIsNull(Long companyId);
}
