class Solution(object):
    def maximumWealth(self, accounts):
        m=0
        for i in accounts:
            a=sum(i)
            if a>m:
                m=a
        return m
        