import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: ` <section class="wrap narrow page">
    @switch (path) {
      @case ('help') {
        <h1>Help & safety</h1>
        <h2>Before you connect</h2>
        <p>
          Health information is self-reported. Discuss vaccination history, maturity and breed-specific
          risks with a qualified vet. A listing or a connection never establishes fitness for breeding.
        </p>
        <h2>Meet safely</h2>
        <p>
          Use the conversation to agree on a public meeting place. Bring someone you trust. Keep
          addresses and private records private. Never send deposits or force animals to interact.
        </p>
        <h2>Report a concern</h2>
        <p>
          Open a dog’s profile or a conversation to block an owner or report abuse. Blocking immediately
          ends active connections. Reports in this demo reach only the local moderator view. For urgent
          welfare concerns, contact a local vet or the appropriate authorities.
        </p>
      }
      @case ('privacy') {
        <h1>Privacy notice</h1>
        <p>
          This frontend preview uses your browser’s session storage to demonstrate profiles, requests,
          conversations and moderation. Use fictional information and test images. Demo accounts in the
          same tab share this storage.
        </p>
        <p>
          Published profiles include your display name, dog details, photos and city. Other demo users
          can see those profiles. Message reports include the reported text for moderator review.
        </p>
        <p>
          The app does not submit your form data to a server or save passwords. Edit your details in
          Settings or reset the demo there to clear the tab’s data. Closing the tab normally clears it
          too.
        </p>
        <p>
          This preview notice applies only to the demo. A reviewed pilot policy, support contact and
          retention schedule are still needed before collecting real data.
        </p>
      }
      @case ('terms') {
        <h1>Terms of use</h1>
        <p>
          This preview is for adults aged 18 or older. Use only fictional details and photos you may
          share. The profiles illustrate how a Nigerian pilot could work.
        </p>
        <p>
          Do not use the service for scams, illegal trade, harassment, fighting, coercion or unsafe
          breeding. Never ask for a deposit. Respect other owners’ decisions and stop if there are
          welfare concerns.
        </p>
        <p>
          A conversation creates no obligation. Obtain professional veterinary advice before any breeding
          decision. These draft terms apply to the preview only.
        </p>
      }
      @case ('forbidden') {
        <h1>403 · Access restricted</h1>
        <p>This page requires a moderator account.</p>
      }
      @default {
        <h1>404 · Page not found</h1>
        <p>That page is unavailable or has moved.</p>
      }
    }
    <a class="btn primary" routerLink="/discover">Discover dogs</a>
  </section>`,
})
export class Info {
  path = inject(ActivatedRoute).snapshot.url[0]?.path;
}
