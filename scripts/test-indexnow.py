import runpy, unittest, subprocess
from pathlib import Path
from unittest.mock import patch
import json
m = runpy.run_path("scripts/notify-indexnow.py")
base = m["ROOT"]
pages = m["routes"](Path("sitemap.xml").read_bytes())
class Tests(unittest.TestCase):
    def test_changes(self):
        old = {"index.html":base, "old.html":base+"old.html"}
        new = {"index.html":base, "new.html":base+"new.html"}
        self.assertEqual(m["changes"](old,new,["index.html","notes.html"]),([base,base+"new.html"],[base+"old.html"]))
        self.assertEqual(m["changes"](new,new,["scripts/foo.py","support/request-a-quote/index.html"]),([],[]))
    def test_sitemap(self):
        for u in ["https://example.com/a.html",base+"x/?q=t",base+"../a.html",base+"index.html"]:
            with self.assertRaises(ValueError):m["routes"](f"<urlset><url><loc>{u}</loc></url></urlset>")
    def test_verification(self):
        path="index.html"
        body=Path(path).read_bytes()
        for code, headers, data, want in [(200,b"",body,True),(200,b"",body.replace(b"<title>",b"<title>Old"),False),(403,b"",body,False),(200,b"X-Robots-Tag: noindex",body,False),(200,b"",b"<html></html>",False)]:
            with patch.dict(m["verify"].__globals__,get=lambda url:(code,headers,data)):
                self.assertEqual(m["verify"](base,path),want)
                self.assertEqual(m["verify"](base,None),False)
    def test_acceptance(self):
        requests=[]
        def fake(*args,data):
            requests.append(json.loads(data)["urlList"])
            return b"200"
        with patch.dict(m["publish"].__globals__,get=lambda url:(200,b"",Path("indexnow-key.txt").read_bytes()),verify=lambda u,p:True,run=fake):
            m["publish"]([base],[],pages)
        self.assertEqual(requests,[[base]])
if __name__=="__main__":unittest.main()
