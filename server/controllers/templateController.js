import Template from '../models/Template.js';

// @desc    Get all templates for organization
// @route   GET /api/templates
// @access  Private (orgadmin)
export const getTemplates = async (req, res) => {
  try {
    const templates = await Template.find({ organizationId: req.user.organizationId });

    res.status(200).json({
      success: true,
      count: templates.length,
      data: templates,
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch templates',
    });
  }
};

// @desc    Get single template
// @route   GET /api/templates/:id
// @access  Private (orgadmin)
export const getTemplate = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    // Check if template belongs to user's organization
    if (template.organizationId.toString() !== req.user.organizationId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this template',
      });
    }

    res.status(200).json({
      success: true,
      data: template,
    });
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch template',
    });
  }
};

// @desc    Create new template
// @route   POST /api/templates
// @access  Private (orgadmin)
export const createTemplate = async (req, res) => {
  try {
    const { templateName, description, category, fields, templateImage } = req.body;

    const template = await Template.create({
      templateName,
      description: description || '',
      category: category || 'general',
      fields: fields || [],
      templateImage: templateImage || '',
      organizationId: req.user.organizationId,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Template created successfully',
      data: template,
    });
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create template',
    });
  }
};

// @desc    Update template
// @route   PUT /api/templates/:id
// @access  Private (orgadmin)
export const updateTemplate = async (req, res) => {
  try {
    let template = await Template.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    // Check if template belongs to user's organization
    if (template.organizationId.toString() !== req.user.organizationId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this template',
      });
    }

    template = await Template.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Template updated successfully',
      data: template,
    });
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update template',
    });
  }
};

// @desc    Delete template
// @route   DELETE /api/templates/:id
// @access  Private (orgadmin)
export const deleteTemplate = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    // Check if template belongs to user's organization
    if (template.organizationId.toString() !== req.user.organizationId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this template',
      });
    }

    await template.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Template deleted successfully',
    });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete template',
    });
  }
};
