const db = require('../config/db');
const { logAudit } = require('../utils/auditLogger');

/**
 * Get all migration projects
 */
exports.getAllMigrationProjects = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM migration_projects ORDER BY id ASC');
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get migration project by ID
 */
exports.getMigrationProjectById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT * FROM migration_projects WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Migration project not found.'
      });
    }
    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new migration project
 */
exports.createMigrationProject = async (req, res, next) => {
  const { project_name, source_system, target_cloud, progress_percentage, status } = req.body;
  try {
    const progress = progress_percentage !== undefined ? progress_percentage : 0;
    const projectStatus = status || 'In Progress';

    const result = await db.query(
      'INSERT INTO migration_projects (project_name, source_system, target_cloud, progress_percentage, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [project_name, source_system, target_cloud, progress, projectStatus]
    );

    // Audit log
    await logAudit(
      req.user.id,
      `Created migration project '${project_name}' (Source: ${source_system}, Target: ${target_cloud}, Progress: ${progress}%)`
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing migration project
 */
exports.updateMigrationProject = async (req, res, next) => {
  const { id } = req.params;
  const { project_name, source_system, target_cloud, progress_percentage, status } = req.body;
  try {
    const selectRes = await db.query('SELECT * FROM migration_projects WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Migration project not found.'
      });
    }
    const current = selectRes.rows[0];

    const finalName = project_name || current.project_name;
    const finalSrc = source_system || current.source_system;
    const finalTarget = target_cloud || current.target_cloud;
    const finalProgress = progress_percentage !== undefined ? progress_percentage : current.progress_percentage;
    const finalStatus = status || current.status;

    const result = await db.query(
      'UPDATE migration_projects SET project_name = $1, source_system = $2, target_cloud = $3, progress_percentage = $4, status = $5 WHERE id = $6 RETURNING *',
      [finalName, finalSrc, finalTarget, finalProgress, finalStatus, id]
    );

    // Audit log
    await logAudit(
      req.user.id,
      `Updated migration project '${result.rows[0].project_name}' (New Progress: ${finalProgress}%, Status: ${finalStatus})`
    );

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a migration project
 */
exports.deleteMigrationProject = async (req, res, next) => {
  const { id } = req.params;
  try {
    const selectRes = await db.query('SELECT project_name FROM migration_projects WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Migration project not found.'
      });
    }

    await db.query('DELETE FROM migration_projects WHERE id = $1', [id]);

    // Audit log
    await logAudit(req.user.id, `Deleted migration project '${selectRes.rows[0].project_name}'`);

    res.status(200).json({
      success: true,
      message: 'Migration project has been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
