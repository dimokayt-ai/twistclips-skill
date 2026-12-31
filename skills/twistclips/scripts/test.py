import studio
data=dict(words=[dict(text='Пап',startMs=100,endMs=440)],shots=[dict(until={'word':0},emotion='joy',camera='cut',action='look'),dict(until=2500,emotion='shock',camera='wide',action='stop')],events=[dict(at={'word':0,'offset':2},emotion='joy')])
p=studio.compile_plan(data)
assert p['shots'][0]['end']==5 and p['events'][0]['frame']==7
data['shots'][1]['ad']='spot.mp4'
try:studio.compile_plan(data)
except ValueError:pass
else:raise RuntimeError('ad overlap')
print('timing OK')
