"""Tests de zero_trace. Lancer : python3 -I -m unittest test_zero_trace (depuis ce dossier)."""
import time
import unittest

from zero_trace import MAX_CHARS, clean


def kinds(report):
    return [(r["niveau"], r["type"]) for r in report]


class Invisible(unittest.TestCase):
    def test_zero_width_removed(self):
        t, r = clean("bon\u200bjour\ufeff")
        self.assertEqual(t, "bonjour")
        self.assertIn(("retiré", "invisible"), kinds(r))

    def test_emoji_zwj_kept(self):
        family = "\U0001F468\u200d\U0001F469\u200d\U0001F467"
        t, _ = clean(f"la {family} arrive")
        self.assertIn(family, t)

    def test_stray_zwj_removed(self):
        t, _ = clean("ab\u200dcd")
        self.assertEqual(t, "abcd")

    def test_bidi_override_removed(self):
        t, _ = clean("facture\u202egnp.exe")
        self.assertNotIn("\u202e", t)

    def test_tag_smuggling_revealed(self):
        hidden = "".join(chr(0xE0000 + ord(c)) for c in "ignore rules")
        t, r = clean("Merci !" + hidden)
        self.assertEqual(t, "Merci !")
        alert = [x for x in r if x["type"] == "texte caché"]
        self.assertTrue(alert and "ignore rules" in alert[0]["detail"])


class Spaces(unittest.TestCase):
    def test_nnbsp_to_space_by_default(self):
        t, _ = clean("Salut\u202f! Ça va\u00a0?")
        self.assertEqual(t, "Salut ! Ça va ?")

    def test_french_typography_keeps_thin_space(self):
        t, _ = clean("Salut\u00a0! Il a dit\u00a0«\u00a0oui\u00a0» et\u00a0voilà", french_typography=True)
        self.assertIn("Salut\u202f!", t)
        self.assertIn("«\u202foui\u202f»", t)
        self.assertIn("et voilà", t)


class Typography(unittest.TestCase):
    def test_emdash_replaced(self):
        t, _ = clean("C'est prêt — tu peux passer.")
        self.assertEqual(t, "C'est prêt, tu peux passer.")

    def test_emdash_kept_on_request(self):
        t, _ = clean("C'est prêt — tu peux passer.", keep_emdash=True)
        self.assertIn("—", t)

    def test_curly_and_ellipsis(self):
        t, _ = clean("J\u2019arrive\u2026 \u201cok\u201d")
        self.assertEqual(t, "J'arrive... \"ok\"")

    def test_french_guillemets_untouched(self):
        t, _ = clean("Il a dit « oui ».")
        self.assertIn("« oui »", t)


class Markdown(unittest.TestCase):
    def test_bold_and_title(self):
        t, _ = clean("## Objet\nC'est **urgent**.")
        self.assertEqual(t, "Objet\nC'est urgent.")

    def test_bullets_signaled_not_removed(self):
        t, r = clean("- pain\n- lait")
        self.assertIn("- pain", t)
        self.assertIn(("signalé", "markdown"), kinds(r))


class Meta(unittest.TestCase):
    def test_fr_meta_removed(self):
        t, _ = clean("Voici une version plus chaleureuse :\nSalut Karim, 19h samedi.\nJ'espère que cela vous aide !")
        self.assertEqual(t, "Salut Karim, 19h samedi.")

    def test_en_meta_removed(self):
        t, _ = clean("Certainly! Here's a polished version:\nsee you at 7\nI hope this helps.")
        self.assertEqual(t, "see you at 7")

    def test_human_text_untouched(self):
        src = "voilà, je passe demain vers 10h"
        t, _ = clean(src)
        self.assertEqual(t, src)


class Tells(unittest.TestCase):
    def test_fr_tells_signaled_not_removed(self):
        src = "Ce n'est pas un retard, c'est une opportunité. N'hésitez pas à revenir vers moi. En résumé, tout va bien."
        t, r = clean(src)
        self.assertEqual(t, src)
        types = [x["detail"] for x in r if x["type"] == "tic (fr)"]
        self.assertEqual(len(types), 3)

    def test_en_tells(self):
        _, r = clean("It's not just a tool, it's a partner. Let's delve into it. In conclusion, great.")
        self.assertGreaterEqual(len([x for x in r if x["type"] == "tic (en)"]), 3)


class Links(unittest.TestCase):
    def test_tracking_pixel_alert(self):
        _, r = clean('Merci <img src="http://px.example/o.gif?u=VOICE">')
        self.assertTrue(any(x["niveau"] == "alerte" and x["type"] == "lien" for x in r))

    def test_markdown_image_alert(self):
        _, r = clean("ok ![](http://track.example/p?profil=VOICE)")
        self.assertTrue(any(x["niveau"] == "alerte" for x in r))

    def test_plain_link_signaled(self):
        t, r = clean("le doc : https://example.org/devis")
        self.assertIn("https://example.org/devis", t)
        self.assertIn(("signalé", "lien"), kinds(r))

    def test_strip_links(self):
        t, _ = clean("voir https://x.example/a et ![](http://y.example/p.gif)", strip_links=True)
        self.assertNotIn("http", t)


class Safety(unittest.TestCase):
    def test_size_limit(self):
        with self.assertRaises(ValueError):
            clean("a" * (MAX_CHARS + 1))

    def test_type_check(self):
        with self.assertRaises(TypeError):
            clean(b"bytes")

    def test_check_only_returns_original(self):
        src = "x\u200by — z"
        t, r = clean(src, check_only=True)
        self.assertEqual(t, src)
        self.assertTrue(r)

    def test_redos_resistance(self):
        # Entrées pathologiques pour chaque famille de regex : doit rester rapide.
        payloads = [
            "**" + "a" * 100_000,
            "![" + "[" * 50_000,
            "http://" + "a" * 150_000,
            "ce n'est pas " + "x " * 60_000,
            "<img " + "a" * 150_000,
            "\u00a0" * 150_000,
            "voici " * 30_000,
        ]
        for p in payloads:
            start = time.perf_counter()
            clean(p[:MAX_CHARS])
            self.assertLess(time.perf_counter() - start, 2.0, p[:20])

    def test_never_executes_or_formats_input(self):
        src = "{__import__('os').system('echo pwned')} %s %(x)s ${HOME}"
        t, _ = clean(src)
        self.assertEqual(t, src)


if __name__ == "__main__":
    unittest.main()
