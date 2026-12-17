<p align="center">
  <img src="docs/readme/banner.png" alt="Onkko's Archive" width="100%">
</p>

<p align="center">
<a href="https://apps.microsoft.com/detail/9NVJBJD22L6D?referrer=appbadge&mode=full" target="_blank"  rel="noopener noreferrer">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://get.microsoft.com/images/en-us%20light.svg">
    <img src="https://get.microsoft.com/images/en-us%20dark.svg" alt="Download from the Microsoft Store" width="200">
  </picture>
</a>
</p>

<p align="center">
  <a href="https://github.com/a32-0/onkkos-archive/releases/latest"><strong>Download from GitHub</strong></a>
  ·
  <a href="https://onkkos-archive.vercel.app">Try it in your browser</a>
</p>

<hr>

<h3>Back in Warframe after a long break? Onkko's Archive reads your public
profile and tells you what came out while you were away that you don't have
yet, and how to get the next thing you want, step by step.</h3>

| Where                    | How                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Your browser**         | Try the [demo](https://onkkos-archive.vercel.app) with two sample players. Nothing to install. To see your own account, use the app.                                                                                                                                                                                                                                                             |
| **Windows 10 or 11**     | Get it from the [Microsoft Store](https://apps.microsoft.com/detail/9NVJBJD22L6D). Microsoft signs it, so Windows installs it without a warning.                                                                                                                                                                                                                                                 |
| **Windows, from GitHub** | Download `onkkos-archive-{version}-setup.exe` and run it. It installs for your user only, with no admin rights. The installer isn't signed, so the first time Windows says "Windows protected your PC", click **More info**, then **Run anyway**. If Smart App Control blocks it, use the Store, or turn it off in Windows Security at your own risk: your whole computer loses that protection. |
| **Linux**                | Download `onkkos-archive-{version}.AppImage`, make it executable (`chmod +x`) and open it.                                                                                                                                                                                                                                                                                                       |

<p align="center">
  <img src="docs/readme/what-it-does.png" alt="What it does" width="100%">
</p>

<table>
<tr>
<td width="50%" valign="top">

### Catch up

Pick an update. **What's new** lists everything that came out from then on, that
update included, by category, and marks the ones you're missing.

</td>
<td width="50%" valign="top">

### Plan

Search for anything, or take a suggestion, and you get its steps in order.
They cover the quests that unlock it, where each part drops with the **best
odds first**, and what you build it from.

</td>
</tr>
</table>

### Then the Star Chart

Both end on the **Star Chart**, one place at a time. It opens on **Start
here**, the first planet you haven't unlocked. Each place lists **what's
left** for you to get there, by category, and you can switch to what you've
mastered or to what's new. Things you can't reach yet are counted, with the
step that opens them, like "Clear the Venus Junction, on Earth".

<p align="center">
  <img src="docs/readme/why-onkko.png" alt="Why this app" width="100%">
</p>

Plenty of good tools already know Warframe. Onkko answers a narrower question:
what's left for you, and in what order.

|                     | Knows what you have | What came out since you left | One goal, step by step | No login, no overlay |
| ------------------- | :-----------------: | :--------------------------: | :--------------------: | :------------------: |
| The wiki            |          —          |              —               |           —            |          ✔️          |
| Mastery checklists  |   You tick it off   |              —               |           —            |          ✔️          |
| Overlay trackers    |         ✔️          |              —               |           —            |          —           |
| Companion apps      |         ✔️          |              —               |           —            |          —           |
| **Onkko's Archive** |       **✔️**        |            **✔️**            |         **✔️**         |        **✔️**        |

The wiki has every fact, spread over a page per thing. A tracker shows your
inventory and leaves the plan to you.

- **It lists only what you can master or collect.** That's your arsenal
  (warframes, weapons, companions, vehicles) and your collection (mods,
  arcanes, relics, resources and the like).
- **It leaves out skins, decorations and the rest of the game**, on purpose.

<p align="center">
  <img src="docs/readme/your-id.png" alt="Your ID" width="100%">
</p>

### The one thing it needs

Your **account ID**, a 24-character code. To find it:

1. Log in at [warframe.com](https://www.warframe.com).
2. Open your browser's developer tools (F12).
3. Copy the value of the `gid` cookie.

It's public. The game shows the same profile to anyone who looks you up, so
there's **no login, no password and no email**.

### Is it safe?

- **There's no AI inside.** The app is plain rules over DE's data and the
  community's item lists. The same profile and the same update always give the
  same list. Nothing is generated while you use it, and your profile goes to no
  AI company.
- **It stays on your computer.** There's no server of ours in between. The app
  keeps your ID in a cookie and a trimmed copy of your profile.
  **Disconnect**, in Profile, forgets your ID.
- **It only reads.** It never reads your screen or your game files, and it
  never changes anything in your account. It reads the sources under Credits,
  plus game data and updates from GitHub. No analytics.
- **It's gentle with DE's servers.** It reads your profile again every 12
  hours, makes at most two new lookups per computer in that time, one at a
  time, and pauses 30 minutes if DE refuses. Asking too often can lock an
  address out of the game itself, so the app never does.

The full list of what it keeps is in the
[privacy policy](docs/privacy.md), and how it protects DE's endpoint is in
[`docs/api.md`](docs/api.md).

<p align="center">
  <img src="docs/readme/how-it-was-built.png" alt="How it was built" width="100%">
</p>

### Built with Spec-Driven Development (SDD)

> **This isn't vibe coding.** Every part of the app was decided in writing
> before any code was written, and each step had to agree with the one
> before it.

| Step | What                                            | What it settles                                                                                                            |
| :--: | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
|  1   | [Constitution](docs/specs/00-constitution.md)   | One page that says what the app is for, who it serves and what it must never do. When anything disagrees with it, it wins. |
|  2   | Design                                          | Every screen drawn in Figma, with its other states, like an empty list, an error or a loading screen.                      |
|  3   | [Specs](docs/specs/)                            | One per screen. Each says what it shows, where its data comes from and how to check that it works.                         |
|  4   | [Plan](docs/history/plan/)                      | How the code is organized, which design system the screens share, how the app is built and released.                       |
|  5   | [Tasks](docs/history/tasks/README.md#the-tasks) | The plan cut into small pieces, each with what must be true before it counts as done. Every commit names its task.         |
|  6   | Code                                            | Written last, one task at a time, with tests for what each task promises.                                                  |

**When the code showed a decision was wrong, the decision changed first, then
the code.** [`docs/history/spec-driven-order.md`](docs/history/spec-driven-order.md)
explains why the work runs in this order.

**Designed by a product designer, built with Claude.** I shaped the
experience, the design and the decisions, and Claude wrote the code, the research
and the documentation alongside me.

<p align="center">
  <img src="docs/readme/credits.png" alt="Credits" width="100%">
</p>

This app wouldn't exist without other people's work. Thank you to all of them.

| Source                                                                                                                                                                                                                                                                                     | What the app takes from it                                                                                                                                                           | Terms                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Digital Extremes](https://www.warframe.com)                                                                                                                                                                                                                                               | The player's public profile (`api.warframe.com`), the [patch notes](https://www.warframe.com/patch-notes), the [drop tables](https://www.warframe.com/droptables) and the game's art | Warframe and its content belong to Digital Extremes                                                                                                                                                                                                                                                                                 |
| [WFCD](https://github.com/WFCD): [warframe-items](https://github.com/WFCD/warframe-items), [warframe-drop-data](https://github.com/WFCD/warframe-drop-data), [warframe-worldstate-data](https://github.com/WFCD/warframe-worldstate-data), [warframestat.us](https://docs.warframestat.us) | Every item with its parts, its recipe and the update that brought it. Also the drop tables as data, the star chart's nodes, the items' art and Varzia's stock                        | MIT ([items](https://github.com/WFCD/warframe-items/blob/master/LICENSE), [drop data](https://github.com/WFCD/warframe-drop-data/blob/main/LICENSE), [worldstate data](https://github.com/WFCD/warframe-worldstate-data/blob/master/LICENSE), [status](https://github.com/WFCD/warframe-status/blob/main/LICENSE)). The art is DE's |
| [The Warframe Wiki](https://wiki.warframe.com)                                                                                                                                                                                                                                             | Missions, vendors, relics, resources and research from its data modules, the prose of a step, and icons and update art, linked and never copied                                      | Text and modules are under "Creative Commons Attribution–Share Alike License (CC BY-SA)", and the site's footer says "CC BY-NC-SA 3.0" ([copyrights](https://wiki.warframe.com/w/Warframe_Wiki:Copyrights))                                                                                                                         |

<sub>The [MIT licence](LICENSE) covers the code and the curated files. Warframe
and its content belong to Digital Extremes. This is a fan project, not
affiliated with or endorsed by Digital Extremes.</sub>
