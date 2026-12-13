Phoropter is a project (https://github.com/hypertheory-labs/phoropter) and is cloned at ../phoropter/ I've been working on for a while.

You'll notice in the clone above, there is a Go application that has a "tui" component. What I'd like to start building here is a replacement for the tui portion.

This is all up for discussion, but based on some slightly related work in the past, here's what I'm envisioning:

- A react app hosted inside of Deno as a desktop app (https://docs.deno.com/runtime/desktop/)
  - we can wait for that part as long as makes sense (the Deno part)
- It needs to be able to browse the phoropter REST api as a hypermedia client (so components based on the microdata there, understanding the link relations, etc.)
- It will no doubt add some client-side affordances on top of that REST api, including sorting, filtering, etc. for lists of things.
- The miccrodata based component thing is important because I want to be able to iterate on alternative representations of certain things.
- The app will at any one time be working in a single directory that is using Phoropter. It will need to write to drafts, etc. as well as annotate drafts.
- it is possible the app will be run when _not_ in a phoropter directory to browse public phoropter sites (e.g. https://hypertheory-labs.github.io/software-center/)
  - I could imagine having several of these sort of "bookmarked" maybe each as a tab or something that supports exploration.
- It will also need the ability to create "lenses", and that's in the phoropter repo.
