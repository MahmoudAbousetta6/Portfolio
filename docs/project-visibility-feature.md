# Project Visibility Feature

## Overview
The dashboard now includes a project visibility toggle that allows you to hide/show individual projects on your portfolio website. This feature gives you full control over which projects are displayed to visitors.

## Features

### Dashboard Controls
- **Individual Project Toggle**: Each project in the dashboard has a "Show this project on the website" checkbox
- **Visual Indicators**: Hidden projects are marked with a "Hidden" badge and have a dashed border
- **Summary Statistics**: A summary card shows the count of visible vs hidden projects

### Frontend Behavior
- **Homepage**: Only visible projects are shown in the projects section
- **Projects Page**: Only visible projects appear in the projects listing and filtering
- **Category Counts**: Filter counts are updated to reflect only visible projects

## How to Use

1. **Access the Dashboard**: Navigate to `/dashboard` in your application
2. **Find Project Visibility**: Scroll to the Projects section and look for the "Project Visibility" field in each project card
3. **Toggle Visibility**: Check/uncheck the "Show this project on the website" checkbox
4. **Save Changes**: Click "Save & Publish" to apply the changes
5. **Verify**: Visit your portfolio website to see the changes take effect

## Technical Implementation

### Database Structure
Each project now includes a `visible` field:
```json
{
  "title": "Project Name",
  "visible": true,  // or false
  // ... other project fields
}
```

### Frontend Filtering
- Projects are filtered using `project.visible !== false` (defaults to visible if not set)
- All project displays respect the visibility setting
- Category counts and search results are updated accordingly

### Default Behavior
- New projects are created with `visible: true` by default
- Existing projects without the field are treated as visible (backward compatibility)

## Benefits

1. **Content Management**: Easily hide projects without deleting them
2. **A/B Testing**: Test different project combinations
3. **Seasonal Content**: Show/hide projects based on relevance
4. **Portfolio Curation**: Maintain a clean, focused portfolio

## Migration Notes

- Existing projects without the `visible` field will be treated as visible
- The feature is backward compatible with existing content
- No data migration is required for existing projects
