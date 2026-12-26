# Security policy

## Supported versions

| Package | Version | Supported |
| --- | --- | --- |
| Bezel (`bezel-tiles` on npm, jsDelivr and unpkg) | 2.x, latest release | Yes |
| Older 2.x releases | | Fixes go into the next release only |
| Bezel | 1.x and earlier | No |

If your site pins an exact version, such as `@2.4.0`, it keeps loading that version, so move the pin to pick up a fix.

## Reporting a vulnerability

Please report it privately, not in a public issue.

1. Open the [Security tab](https://github.com/ShazMoghaddam/bezel/security) and press **Report a vulnerability**, or go straight to [a new advisory](https://github.com/ShazMoghaddam/bezel/security/advisories/new).
2. Describe the problem, the version you tested, and the steps, markup or link that show it.

You'll get a reply within 7 days. Once the problem is confirmed, I'll agree a fix and a disclosure date with you, and credit you in the advisory and the changelog unless you'd rather stay anonymous.

## Scope

In scope:

- The tiles in `src/` and `dist/`, for example text from an attribute, a place name or a calendar event that ends up running as script or markup in a page.
- The calendar reader, for example an `.ics` feed that runs script or freezes the page.
- The Studio and website in `site/`, for example a shared design link that runs script.
- The desk display, `site/display.html`, for example a link whose settings run script.
- The macOS widget in `ubersicht/`, for example a calendar feed or setting that runs a command.
- The release workflows in `.github/workflows/`.

Out of scope:

- Pages that pass untrusted HTML into Bezel by other means, such as setting `innerHTML` themselves.
- Problems in third-party services such as Open-Meteo, jsDelivr, unpkg or npm. Please report those to the service.

## Keep private calendar links private

A private `.ics` address works like a password: anyone who has it can read the calendar. If you add one to a tile, it becomes part of the code and the desk display link, so remove it before you publish or send either. The Studio's **Share** link leaves it out. Share links made before this was fixed may still include one. If one gets out, reset the address in your calendar's settings.
