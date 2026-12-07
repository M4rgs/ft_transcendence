package app.repository;

import app.model.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findForLoginChallenge(@Param("id") Long id);

    @Modifying
    @Transactional
    @Query("""
        UPDATE User u SET u.password = :newPassword
        WHERE u.id = :id AND u.password = :expectedPassword AND u.role = 'customer' AND u.isBanned = false
    """)
    int updateCustomerPassword(@Param("id") Long id,
                               @Param("expectedPassword") String expectedPassword,
                               @Param("newPassword") String newPassword);

    @Modifying
    @Transactional
    @Query("""
        UPDATE User u SET u.password = :newPassword
        WHERE u.id = :id AND u.password = :expectedPassword AND u.role = 'company' AND u.isBanned = false
    """)
    int updateCompanyPassword(@Param("id") Long id,
                              @Param("expectedPassword") String expectedPassword,
                              @Param("newPassword") String newPassword);

    User findByPhone(String phone);

    User findByEmail(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmail(String email);
    User findByEmailIgnoreCase(String email);

    List<User> findByRoleIgnoreCase(String role);

    List<User> findByRoleAndIsVerifiedFalse(String role);

    @Query("SELECT u FROM User u WHERE " +
           "(:role IS NULL OR u.role = :role) AND " +
           "(:banned IS NULL OR u.isBanned = :banned) AND " +
           "(:search IS NULL OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(u.phone) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<User> findByFilters(@Param("role") String role, 
                          @Param("banned") Boolean banned,
                          @Param("search") String search,
                          Pageable pageable);

    long countByIsBannedTrue();

    long countByRole(String role);
    long countByRoleAndIsBannedFalse(String role);
    long countByRoleAndIsBannedTrue(String role);
    
        
    long countByIsBannedFalse();
        
    long countByCreatedAtAfter(LocalDateTime date);
    long countByCreatedAtBefore(LocalDateTime date);


    long countByRoleAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
    String role,
    LocalDateTime start,
    LocalDateTime end);

    long countByRoleIgnoreCaseAndCreatedAtBefore(
        String role,
        LocalDateTime date
    );

    @Query("""
        SELECT
            YEAR(u.createdAt),
            MONTH(u.createdAt),
            LOWER(u.role),
            COUNT(u)
        FROM User u
        WHERE u.createdAt >= :start
        GROUP BY
            YEAR(u.createdAt),
            MONTH(u.createdAt),
            LOWER(u.role)
        ORDER BY
            YEAR(u.createdAt),
            MONTH(u.createdAt)
        """)
    List<Object[]> countRegistrationsByMonthAndRole(@Param("start") LocalDateTime start);

}
