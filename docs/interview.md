# PC build sharing interview

## Initial prompt

> The PC build picker lets users choose one part per slot from a fixed catalog.
> Add a way to share a completed build. Opening the link in a fresh browser
> session should restore the exact parts. The app has no accounts, and sharing
> a build must work without storing the build or link on a server. Every complete
> combination is valid.

Give the candidate the starter and the README. Check the flow by choosing parts,
copying a link, and opening it in a fresh browser session. Try a malformed link
and check that the picker is still usable. Any reversible URL format is fine for
this stage.

## Follow-up for a working share flow

> In each slot, a handful of popular SKUs account for most selections. We want
> shorter URLs for typical builds while keeping every build shareable. How would
> you change the link format? Show what happens for an all-popular build and for
> a build with mostly popular parts and one uncommon part.

The first two SKUs in each slot are the popular ones for this exercise. If the
candidate needs sample frequencies, assume 60% and 25% for those two, and 2.5%
each for the other six. These are per-slot frequencies. Use actual sample builds
to compare link lengths, or state an independence assumption when estimating an
average from the frequencies. Judge the result in URL characters, including any
format markers.

Use the remaining time to choose between a design discussion and implementing the
change. If there is time for another requirement, ask the candidate to keep
previously shared links working while the app starts issuing shorter links.
