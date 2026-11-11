package app.repository;

import app.entity.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    List<Portfolio> findByWorkerId(Long workerId);
    Long countByWorkerId(Long workerId);
}