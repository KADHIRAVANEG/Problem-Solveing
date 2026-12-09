class Solution(object):
    def reverseWords(self, s):
        words = s.split(" ")
        r=[]
        for w in words:
            r.append(w[::-1])
        return " ".join(r)
        