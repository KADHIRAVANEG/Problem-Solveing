class Solution(object):
    def totalMoney(self, n):
        total = 0
        week = 1          
        day_in_week = 0   
        
        for i in range(n):              
            today = week + day_in_week  
            total += today              
            
            day_in_week += 1            
            if day_in_week == 7:        
                day_in_week = 0         
                week += 1              
        
        return total
        