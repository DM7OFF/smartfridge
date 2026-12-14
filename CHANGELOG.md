# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-13
### Added
- Initial SmartFridge release
- Barcode scanning with ZXing + Open Food Facts integration
- Inventory management (fridge, freezer, pantry categories)
- Expiration tracking with Fresh/Expiring Soon/Urgent/Expired statuses
- AI recipe generation with OpenAI GPT-4o-mini
- Shopping list with purchase tracking and duplicate prevention
- 7-page navigation: Dashboard → Fridge → Freezer → Pantry → Recipes → Shopping List → Settings
- Dashboard stats cards and expiration distribution chart
- User-configurable notification preferences
- Supabase backend with RLS policies and database schema
- API routes: /api/products/lookup, /api/inventory, /api/recipes/generate, /api/shopping

## Future Versions
- [ ] Supabase Auth integration
- [ ] Manual item entry enhancements
- [ ] Advanced notification scheduling
- [ ] Recipe search and filtering