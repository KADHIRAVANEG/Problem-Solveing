class Solution(object):
    def largestAltitude(self, gain):
        a = [0]                   
        
        for g in gain:
            a.append(a[-1] + g)  
        
        return max(a)             
        