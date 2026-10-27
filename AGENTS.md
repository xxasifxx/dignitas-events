# Architecture

- Keep the launch gate above all routes and lazy-load the homepage so pre-launch visitors cannot navigate to the site and do not load its page content. Use one timezone-explicit deadline shared by the gate and its tests.