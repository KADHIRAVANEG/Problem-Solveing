class Solution(object):
    def countDigits(self, num):
        c =0
        t=num
        while t>0:
            d=t%10
            t=t//10
            if d>0:
                if num%d==0:
                    c+=1
        return c
        