package com.codelens.project.repository;

import com.codelens.project.model.ProjectFileFinding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectFileFindingRepository extends JpaRepository<ProjectFileFinding, Long> {
    List<ProjectFileFinding> findByProjectReviewSessionId(Long projectSessionId);
}
