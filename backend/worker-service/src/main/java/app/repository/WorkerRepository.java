package app.repository;

import app.entity.Worker;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkerRepository extends JpaRepository<Worker, Long> {

                Worker findByPhone(String phone);
                List<Worker> findByVerified(String verified);
}