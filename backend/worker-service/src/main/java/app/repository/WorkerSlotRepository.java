package app.repository;

import app.entity.WorkerSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkerSlotRepository extends JpaRepository<WorkerSlot, Long> {
            
            void deleteByWorkerId(Long workerId);

            List<WorkerSlot> findByWorkerId(Long workerId);
}