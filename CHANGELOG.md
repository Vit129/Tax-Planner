# Changelog

Notable changes to Tax-Planner are documented here. This file follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.2] - 2027-01-01

### Documentation
- Convert DESIGN.md to the open DESIGN.md format ([`292c95f`](https://github.com/Vit129/Tax-Planner/commit/292c95f3c89e5607f988e82c6bcc94fe7beb8881))

### Fixed
- Make red text readable in both themes ([`03aaa4e`](https://github.com/Vit129/Tax-Planner/commit/03aaa4e2f790e3f839c4dedd8b95a52033a5e480))

## [2.1.1] - 2026-12-26

### Documentation
- Say where a project-only skill goes ([`44b54a5`](https://github.com/Vit129/Tax-Planner/commit/44b54a5feac366c6e9950458b191d8874b2d90b5))

## [2.1.0] - 2026-12-21

### Added
- Match My-Investment-Port salary, PVD and tax-year handling ([`d883b70`](https://github.com/Vit129/Tax-Planner/commit/d883b70f27d06c66dcaacfd65ab061e9f2ad6b68))

### Documentation
- Sync README, architecture, product, and design with current code ([#25](https://github.com/Vit129/Tax-Planner/pull/25)) ([`7a94726`](https://github.com/Vit129/Tax-Planner/commit/7a9472621c6a912372d3fa73217ac73689c3265e))
- Adopt 4-doc model with PROJECT_STRUCTURE.md and retire CONTEXT.md ([#26](https://github.com/Vit129/Tax-Planner/pull/26)) ([`736fc2e`](https://github.com/Vit129/Tax-Planner/commit/736fc2e32c3cc7e928695e008bb5871ff6e0044b))
- Update test locations and CI commands ([`dfb4e44`](https://github.com/Vit129/Tax-Planner/commit/dfb4e44ab570987c8eccb358ecd79cad1bfb6c73))

## [2.0.6] - 2026-12-06

### Fixed
- Remove legacy v1 CSS rules and typography inline style overrides ([#24](https://github.com/Vit129/Tax-Planner/pull/24)) ([`5798a05`](https://github.com/Vit129/Tax-Planner/commit/5798a057fa045353771c3f748836455e99c4a45f))

## [2.0.5] - 2026-12-05

### Documentation
- Link the live site at the bottom of the README ([`27da5a4`](https://github.com/Vit129/Tax-Planner/commit/27da5a4fc87d8fef0edfdca602a5a9986e308edc))

### Fixed
- Drop legacy hero/tile CSS and off-by-one so Tax-Planner matches MIP ([`716a073`](https://github.com/Vit129/Tax-Planner/commit/716a07307cd615bc72570d9f5ce5d306ba79fa22))

## [2.0.4] - 2026-12-05

### Added
- Show simulator buy targets from shared tax-ui ([`81f3422`](https://github.com/Vit129/Tax-Planner/commit/81f3422f68ef19341181ce02ae79d85e1aaede8f))

## [2.0.0] - 2026-12-05

### Added
- Migrate Tax-Planner to shadcn/ui Hybrid Fintech x Terminal ([`679e32f`](https://github.com/Vit129/Tax-Planner/commit/679e32f12a3963cc8df2c147dc1b3877a5ab1b49))

### Fixed
- Stop commit scripts sweeping stray untracked files into commits ([`bec127a`](https://github.com/Vit129/Tax-Planner/commit/bec127a7fb6a7de19b599bd1de305d31809b8ed6))

## [1.5.0] - 2026-11-30

### Changed
- Read tax-rule constants from taxRules instead of repeating literals ([`6d4b48e`](https://github.com/Vit129/Tax-Planner/commit/6d4b48e3bbd3647f070136093edaa26f3447aecb))
- Tax-core is the single engine; the shared other-income tab replaces the local editor ([`313042e`](https://github.com/Vit129/Tax-Planner/commit/313042e4eef646541decc6ca5442bbadf30dcfdf))

### Documentation
- Document the real directory layout and the BE/FE mapping for test tags ([`f9c13c2`](https://github.com/Vit129/Tax-Planner/commit/f9c13c2450749f73d871583bdc094c0924917f28))
- Describe the shared engine and the saved other-income shape ([`5c13464`](https://github.com/Vit129/Tax-Planner/commit/5c13464922345b46d0bf6771a27eddea2848cf38))

### Fixed
- Stop other-income type change from crashing the page with a stale final-tax flag ([`e6c0927`](https://github.com/Vit129/Tax-Planner/commit/e6c0927301697994a5c97e1fe41f996caf5e8f64))
- Keep the saved plan when it cannot be restored instead of overwriting it ([`a2ba086`](https://github.com/Vit129/Tax-Planner/commit/a2ba086801a4c67ccc222bd07ee2e43234f7e692))
- Use shared baht formatter and typography token, clamp withholding to gross ([`3f0ce00`](https://github.com/Vit129/Tax-Planner/commit/3f0ce005f6fdc19eafc23a03b2db7151bbf371b1))

## [1.4.6] - 2026-11-22

### Changed
- Centralize transparent color token ([`2dc1a6c`](https://github.com/Vit129/Tax-Planner/commit/2dc1a6c660f3fc41d8bfe9c7ffc87ce7a0b71b97))
- Centralize font family tokens ([`4ff1f97`](https://github.com/Vit129/Tax-Planner/commit/4ff1f9700364c3edb55e617679d1221e22dc18e1))

## [1.4.5] - 2026-11-22

### Changed
- Separate application composition from layers ([`8cb6d40`](https://github.com/Vit129/Tax-Planner/commit/8cb6d4013dee1be95bc896af7dd6350b197be7c4))
- Centralize theme color values ([`421d653`](https://github.com/Vit129/Tax-Planner/commit/421d6532e43a9a7cb2667f415d4bc978991e88bb))
- Centralize remaining Thai text ([`18af6f4`](https://github.com/Vit129/Tax-Planner/commit/18af6f46bba4c1fd9adf45137c76aae3c51cd5d7))
- Centralize CSS font sizes ([`298a237`](https://github.com/Vit129/Tax-Planner/commit/298a237a852b779ab2a65da05ffd774232be207a))

### Documentation
- Align project docs with current layers ([`b59ed3d`](https://github.com/Vit129/Tax-Planner/commit/b59ed3dd182bab06ef847d7a5f29663541b35a09))

### Fixed
- Read shared packages with a scoped deploy key ([`fc20686`](https://github.com/Vit129/Tax-Planner/commit/fc206865f9cb9570d01a2280dbb3c0253c021e87))
- Centralize favicon glyph sizing ([`3c77081`](https://github.com/Vit129/Tax-Planner/commit/3c770818694b85ac63fdd9f8d024a8b0e4c8f510))
- Source browser title from strings ([`9c8435b`](https://github.com/Vit129/Tax-Planner/commit/9c8435bf6d0e8f75ceab0160103cf416b4584333))
- Source shared UI labels from strings ([`8c9a7b1`](https://github.com/Vit129/Tax-Planner/commit/8c9a7b1c2073139a14969895efe84ffeeb379490))

## [1.4.3] - 2026-10-30

### Fixed
- Align release and Pages deployment workflow ([`59ec3ab`](https://github.com/Vit129/Tax-Planner/commit/59ec3ab5c2cdcc08d9614c6fd1e62041aac67d46))
- Open tax summary when inputs exist ([`14d7640`](https://github.com/Vit129/Tax-Planner/commit/14d764073f8437c459917292e055f40ba6e4d54a))

## [1.4.2] - 2026-10-30

### Fixed
- Restore income category tabs ([`ab4e4e5`](https://github.com/Vit129/Tax-Planner/commit/ab4e4e52339e0b8fd60930ac3ab53a086a4bdede))

## [1.4.1] - 2026-10-30

### Added
- Complete mixed income tax planning ([`99b8840`](https://github.com/Vit129/Tax-Planner/commit/99b88403ee10c2df6d0e30c71d622ac0ec847160))

## [1.4.0] - 2026-10-29

### Added
- Support soft power art and social enterprise deductions ([#4](https://github.com/Vit129/Tax-Planner/pull/4)) ([`431b338`](https://github.com/Vit129/Tax-Planner/commit/431b33813da41b8ccc2fb92dc79f2acf2b9cf0dc))

## [1.3.0] - 2026-10-29

### Added
- Support solar rooftop deduction up to 200,000 for tax year 2569 ([`939e798`](https://github.com/Vit129/Tax-Planner/commit/939e7985f8ee6cc5d91dbfff5fbd0a4b007526da))

## [1.2.0] - 2026-10-29

### Added
- Add interactive start.js CLI workflow and isolated git plumbing deploy script ([`6d6fc51`](https://github.com/Vit129/Tax-Planner/commit/6d6fc51a02d5c8064f7d2e213c016d769b8bc30a))
- Add taxLogicScenario Playwright API and UI test suite with 14 golden scenarios ([`9d64758`](https://github.com/Vit129/Tax-Planner/commit/9d647585c42001a02303e4b0ded010e838da4e8c))
- Add the easy tax adapter and tests with an invented fixture ([`8336076`](https://github.com/Vit129/Tax-Planner/commit/833607671d63b6ea5e3e58447fed0aa18fdb6fcb))
- Use the shared TaxEasyApp wizard through the adapter ([`25b27dc`](https://github.com/Vit129/Tax-Planner/commit/25b27dc666defbb3a654afedc632f3f632db3b13))
- Use the shared pool card, tax waterfall and pension/NSF tiles ([`d770b23`](https://github.com/Vit129/Tax-Planner/commit/d770b231076d22756e542737863f549edafcd145))

### Changed
- Align taxLogicScenario to AODD-AISDLC Playwright QA standard with Page Object and Fixture ([`20a5db0`](https://github.com/Vit129/Tax-Planner/commit/20a5db0482dad6fe9531527b5d65b6e5585d204d))

### Documentation
- Add comprehensive PRODUCTS, ARCHITECTURE, DESIGN and update README ([`7fbdc28`](https://github.com/Vit129/Tax-Planner/commit/7fbdc282c1ced477704e24775e9d5afa3b605ef1))
- Add live GitHub Pages URL and deploy npm script ([`dd8ae8d`](https://github.com/Vit129/Tax-Planner/commit/dd8ae8d86c82ac44425a005bf3d22c8951c17d83))
- Record architecture guard token import requirement ([`99e1c0a`](https://github.com/Vit129/Tax-Planner/commit/99e1c0a3f8f172916b405fc7002d3d94849ab665))
- Record 2569 SSO ceiling rule (875/mo, 10,500/yr) ([`5d7e0b5`](https://github.com/Vit129/Tax-Planner/commit/5d7e0b5ef072f2c1516d80aaab72f5fd7a4f89cc))
- Consolidate PRODUCTS.md into canonical PRODUCT.md with In/Out of Scope ([`75a7fb5`](https://github.com/Vit129/Tax-Planner/commit/75a7fb558b37ea9a6c3fc8c854f4d8be9acae9be))
- Add Claude and Antigravity as contributors ([`6cc8c2a`](https://github.com/Vit129/Tax-Planner/commit/6cc8c2a8bf24fd1ac6daad8bec2e4ea9bc6b93ea))
- Add All-Contributors avatar grid and update copyright notice ([`32bf36e`](https://github.com/Vit129/Tax-Planner/commit/32bf36e64055565d00787b8597837e0c92cd5d9b))
- Update copyright notice with co-authors ([`a6bf34c`](https://github.com/Vit129/Tax-Planner/commit/a6bf34cc2422c52c6b2b4241fe11533b64a26e21))

### Fixed
- Import TYPOGRAPHY in SalarySection, add favicon, and add import guard test ([`79351a9`](https://github.com/Vit129/Tax-Planner/commit/79351a949c2452612812449633e3c3a7305f36b0))
- Align Social Security ceiling to 2569 law (875/mo, 10,500/yr cap) ([`9691f20`](https://github.com/Vit129/Tax-Planner/commit/9691f20d84588f36bd0935748853da81738fe668))
- Shorten the month detail card so it reads at a glance ([`ad62226`](https://github.com/Vit129/Tax-Planner/commit/ad622264e64910926909f108c52b8b3a7b046f08))

## [1.1.0] - 2026-10-24

### Added
- Initial commit for Tax-Planner with logic/ui separation and vitest suite ([`b29a720`](https://github.com/Vit129/Tax-Planner/commit/b29a720a9595493f1d8ffb0b83f0af9be3abe975))
- Add integrated 12-month calendar view with monthly breakdown ([`2feb35e`](https://github.com/Vit129/Tax-Planner/commit/2feb35e262b15ab78493adf36541460ae48c2ae6))
- Separate logic, ui, config tokens, shared components and set bright cream default ([`c4c7266`](https://github.com/Vit129/Tax-Planner/commit/c4c72664886fff9597c7ef6d0a6ad67507d50c8f))
- Integrate @vit129 shared packages and bump version to v1.1.0 ([`75a6039`](https://github.com/Vit129/Tax-Planner/commit/75a6039a174a7e861b18f54ffb82db82b1baff84))

### Documentation
- Add UI mockup and stack/logic/UI decision page ([`e51d93b`](https://github.com/Vit129/Tax-Planner/commit/e51d93b74e803d028e039f23da19da5a4ef8c4fc))
- Update tax mockup to match latest Tax page design ([`e8df47c`](https://github.com/Vit129/Tax-Planner/commit/e8df47cd24147863600c7b0ddb7cad2dcb0337f9))