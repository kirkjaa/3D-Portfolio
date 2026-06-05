/* ===========================================================================
   data.js — ALL the words that show up in your portfolio live here.

   Students: this is the ONLY file you need to edit to make the portfolio
   "yours". Change the names, links, and text below. Don't touch the `id`
   fields — the 3D world uses them to know which popup to open.
   =========================================================================== */

export const PORTFOLIO = {
  // Shown on the start screen / used for the page title.
  owner: 'Your Name',

  // Each key matches an interactive object placed in the world (see world.js).
  // `title` + `body` (HTML string) are rendered inside the popup card.
  stations: {
    desk: {
      id: 'desk',
      title: '💼 About Me',
      body: `
        <p>Hi! I'm <strong>Your Name</strong>, a developer who loves building
        things for the web. I turned my portfolio into a tiny game so you'd
        actually enjoy reading it.</p>
        <h3>What I do</h3>
        <ul>
          <li>Frontend & creative web development</li>
          <li>Interactive 3D experiences with Three.js</li>
          <li>Turning ideas into shipped products</li>
        </ul>
        <div class="tag-row">
          <span class="tag">JavaScript</span>
          <span class="tag">React</span>
          <span class="tag">Three.js</span>
          <span class="tag">Node.js</span>
        </div>`
    },

    certificate: {
      id: 'certificate',
      title: '🏆 Experience',
      body: `
        <h3>Senior Developer · Acme Co. (2022 – now)</h3>
        <p>Led the frontend rebuild that cut page-load time in half.</p>
        <h3>Developer · Startup XYZ (2019 – 2022)</h3>
        <p>Shipped the first version of the product used by 50k+ people.</p>
        <p style="margin-top:14px"><em>Replace these with your own roles in
        <code>src/data.js</code>.</em></p>`
    },

    computer: {
      id: 'computer',
      title: '💻 Projects (GitHub)',
      body: `
        <p>A few things I've built. Swap these for your own repos.</p>
        <ul>
          <li><a href="https://github.com" target="_blank" rel="noopener">★ Project One</a> — what it does and why it's cool.</li>
          <li><a href="https://github.com" target="_blank" rel="noopener">★ Project Two</a> — a tool I use every day.</li>
          <li><a href="https://github.com" target="_blank" rel="noopener">★ This Portfolio</a> — the thing you're standing in.</li>
        </ul>
        <div class="tag-row">
          <span class="tag">Open source</span>
          <span class="tag">200+ stars</span>
        </div>`
    },

    camera: {
      id: 'camera',
      title: '🎥 Content & YouTube',
      body: `
        <p>I make videos and write about what I learn.</p>
        <ul>
          <li><a href="https://youtube.com" target="_blank" rel="noopener">▶ My YouTube channel</a></li>
          <li><a href="https://dev.to" target="_blank" rel="noopener">✎ My blog on DEV</a></li>
        </ul>
        <p>Latest series: <strong>"Building games for the web."</strong></p>`
    },

    bookshelf: {
      id: 'bookshelf',
      title: '📚 Reading List',
      body: `
        <p>Books that shaped how I think and build:</p>
        <ul>
          <li><em>The Pragmatic Programmer</em></li>
          <li><em>Game Programming Patterns</em> — free online, highly recommend</li>
          <li><em>Refactoring</em> — Martin Fowler</li>
        </ul>`
    },

    mailbox: {
      id: 'mailbox',
      title: '✉️ Get in touch',
      body: `
        <p>Want to work together or just say hi?</p>
        <ul>
          <li>Email: <a href="mailto:you@example.com">you@example.com</a></li>
          <li><a href="https://linkedin.com" target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a href="https://twitter.com" target="_blank" rel="noopener">Twitter / X</a></li>
        </ul>
        <p style="margin-top:14px">Thanks for exploring my little house. 👋</p>`
    }
  }
};
