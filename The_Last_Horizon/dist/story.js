const faces=['one.webp','two.webp','three.webp','nerath.webp','orbit.webp','riven.webp','atlas.webp','kryos.webp','solkar.webp','tharion.webp','hollow.webp','convergence.webp','titan.webp','observatory.webp','architect.webp'],ids=[0,2,1,11,3,6,9,5,4,7,8,10,4,1,2];
const acts=['The unsolvable mystery','The enemy revealed','The fall of the heroes','The last possibility','The last horizon'];
const abilities=[
['Gravity well','Lift steel wreckage and hurl attackers back with your gauntlet. Kinetic shielding can cover an evacuation party.','#64ebff'],
['Temporal reconstruction','Rebuild the last movements of a victim from traces of light. A short temporal lock arrests machines in mid-flight.','#ffce82'],
['Spatial rift','Fold a gap in space to reach a distant ledge. Twin blades turn the same energy into a close-range attack.','#c49aff'],
['Stellar navigation','See paths through unstable gravity even when instruments fail.','#72c8ff'],
['Mass forge','Reshape armour and debris into charged artillery.','#ff7954'],
['Time reversal','Roll an object back through its own history.','#b0ccff'],
['Shadow veil','Bend the light around a moving body until it disappears.','#9989ff'],
['Plasma reflection','Store the energy of a blow and return it with a spear.','#ffe487'],
['Living shield','Grow fields that mend the tissue of anyone inside.','#69ecac'],
['Machine communion','Transfer awareness to a network of machines.','#8af1d4'],
['Elemental transference','Pull heat out of the atmosphere to form ice and fire.','#ff966b'],
['Relic resonance','Wake a buried machine by reproducing its original frequencies.','#ffda95'],
['Worldbreaker','Concentrate the weight of a city into a single hammer blow.','#ff6738'],
['Mirror mind','Build a convincing world around the memory someone most wants to change.','#e49ffc'],
['Dimensional hunt','Pierce the barrier between worlds to intercept a fleeing target.','#aa96ff'],
['Causality','Predict whole civilisations and rebuild a universe around a chosen outcome.','#ffc464']
];
const objectives=[
[
['Get back onto the elevator','Hang on to the ledge and press Space to pull yourself up.'],
['Free the trapped passengers','Run up the centre aisle. Use Q near the fallen orange girder to lift it.'],
['Start the evacuation','Use the blue console on the left side of the arch. Press E.'],
['Keep the evacuation shield up','Stay near the evacuees and activate R. The shield moves with you. Keep them inside the blue dome until the shuttle closes.'],
['Make the salvage delivery','Take the replacement fuse to the control desk at the far end of the platform.'],
['Clear the defence machines','Hold J or left click to fire. Use Q to pull drones together, R to block, F up close. Dodge red circles with C.'],
['Stop the siege walker','Stand beside a blue capacitor. Dodge the mortar when its red circle stops moving. The explosion will expose the walker’s core.'],
['Reach the emergency tram','Board the tram on the right to reach the orbital elevator.']
],
[
['Follow Orion to the broken span','Approach the violet edge. Q folds space to the next island. The dash is guided.'],
['Cross the disappearing bridge','Dash from each violet marker to reach the sun wheel. The second platform falls away after you land.'],
['Rebuild the temple causeway','Operate the sun and moon controls. Both causeway sections must point towards the temple. Watch the bridge turn as you work.'],
['Climb the waterfall steps','Cross the repaired bridge and climb the ledges with Space. Follow the water flowing up.'],
['Trick the guardian into breaking the seals','Stand inside a gold seal. When the beam locks red, dodge away. Break both seals.'],
['Take down the temple guardian','The core opens after each slam. Dodge its shockwave and attack. Q dashes towards the guardian, F strikes with your blades.'],
['Enter the inner chamber','Go through the opened gate. Approach the floating violet Axiom and press E.']
],
[
['Scan the sealed office','Activate Q. Inspect the door panel, the scientist and the security recorder with E. Your casebook keeps every finding.'],
['Reconstruct the last minutes','Activate the amber timeline console beside the window. Review both events and compare their times.'],
['Search the false wall','Replay the final trace with Q. Follow the scientist to the loose wall panel on the right.'],
['Intercept the courier drone','Cross the rooftops. Use Q near a moving sentry to freeze it. Reach the courier at the end of the elevated walkway.'],
['Recover the stolen page','Disable the sentries, then get near the courier. Use Q to stop it and press E while it is frozen.'],
['Read the final page','At home, walk to the desk and open the notebook.']
]
];
const openings=[
[['Orbital elevator 07','“Cassian! Forty-three people are still on the upper deck!”'],['Cassian','“Then I’d better start climbing.”']],
[['Orion','“Nine million years and those stones are still moving. We’re looking for a map, Zev. Try to leave the temple standing.”'],['Zevran','“Every ancient temple I’ve entered has tried to kill me. At this point, I consider it a traditional welcome.”']],
[['Dispatch','“One entrance. Locked from the inside. No weapon. The victim was studying the planets that went missing.”'],['Elara','“Seal the roof. And leave the clocks alone.”']]
];
const endingsText=[
[['Earth  /  After the evacuation','“You saw it vanish. You were looking right at it.”\nThe pilot turns to Cassian. “What’s Elarion?”'],['Unknown signal','A salvage radio, silent for six years, picks up his sister’s voice.'],['Cassian’s sister','“Cassian, please listen to me. We didn’t die. And whatever you do, don’t let them bring us back.”']],
[['Temple archive','The violet Axiom of Space rises into Zevran’s hands. A voice fills the chamber.\n“Identity confirmed. Welcome home, First Son.”'],['Orion','“That face. Zev, that’s you.”'],['Zevran','“How old is it?”'],['Orion','“I just checked twice. Nine million years.”']],
[['The last entry','“At exactly 11:47 PM, someone will knock on your door. Do not open it.”'],['11:46 PM','Elara holds the page up to the window. Even the way the writer corrects a seven is unmistakable. It’s her handwriting.'],['11:47 PM','[Three knocks at the door.]'],['First Light  /  End of chapter 03','Somewhere above the clouds, a temple remembers a man who has never been there. On Earth, a brother remembers a world no one else can name. Elara turns the page.']]
];
const act=i=>Math.floor(i/6);

objectives.push([
 ['Follow the expedition beacons','Swim with WASD. Space rises, Z dives. Press Q near each amber beacon to hear the expedition log. Hold Shift for a burst of speed.'],
 ['Reach the submerged lock','Pass beneath the leviathan. Use R if it gets close. Swim to the circular hatch and press E.'],
 ['Balance the flood chambers','Approach the brass console. Pour water between the three chambers until the two large tanks each hold four units. H suggests a transfer.'],
 ['Cross the rising causeway','Follow the lit plinths. Hold W and Space together to jump each gap. The tether catches you if you fall.'],
 ['Align the celestial instrument','At the far pedestal, rotate each orbit until its star meets the matching hollow circle. H will point out the next turn.'],
 ['Identify the twelve chambers','Stand between the pairs of amber pods. Press Q at each pair to compare both genetic signatures.'],
 ['Read the prediction','Approach the globe beyond the final pair of chambers and press E to compare dates.']
],[
 ['Locate the missing transmission','Fly toward the orange distress recorder. W and S control thrust, A and D steer, Space climbs, Z descends. Q guides you along a safe path.'],
 ['Draw the fighters away','Fly to the transport’s distress marker. Press Q there to trace a decoy route, then follow the blue gates away from the civilians.'],
 ['Protect the civilian transport','Hold J or left click to fire. Move toward a fighter to lock on. Q widens your firing arc. Dodge the red tracking beams with C or shield with R.'],
 ['Thread the asteroid field','Steer through each ring. Press Q for guided steering and R for shields. You can shoot smaller rocks with J.'],
 ['Dock at the relay station','Fly to the blue docking ring. Press E to leave the ship.'],
 ['Cross the unpowered station','Float to the two amber tether points and reconnect them with E. Space rises and Z descends. Q plots a safe flight path. R blocks the arcs.'],
 ['Investigate the fracture','Use the last tether to reach the observation window. Approach the fracture and press E.']
]);
openings.push([
 ['Nerath  /  1,860 metres below the surface','Orion turns the dial on a battered brass receiver. A three-note whistle comes back through the water.'],
 ['Orion','“When I was little, that was how Grandpa called me home for dinner.”'],
 ['Zevran','“How long has he been down there?”'],
 ['Orion','“Twenty years. The battery in this thing lasted six months.”']
],[
 ['Elarion orbit  /  Last known coordinates','Where a planet should be, a handful of abandoned ships turn slowly around nothing.'],
 ['Nyra','“I used to fly this approach at night. You could see the stadium lights from here.”'],
 ['Cassian','“My sister’s transmission came from these coordinates. Wait. There’s another voice.”'],
 ['Emergency channel','“Any ship near the relay, we have civilians aboard. Our engines have just—”']
]);
endingsText.push([
 ['Architect archive  /  Cycle 8,416','Orion scrolls back. Eight thousand four hundred and fifteen earlier versions of the universe. A date beneath each one.'],
 ['Zevran','“That mark beside Earth. What does it mean?”'],
 ['Orion','“I thought it was a crack in the glass.”'],
 ['The prediction','The wall lights up. Oceans boil off the image of Earth. The crust splits along a glowing seam. Orion checks the instrument against his watch.'],
 ['Orion','“Seventeen days, Zev. That’s all we’ve got.”']
],[
 ['Observation deck  /  Relay Nine','A line of light opens along the broken glass. Under it, a floodlit stadium. Traffic on the bridge. A match is coming to an end.'],
 ['Nyra','“There. My dad always leaves five minutes early to beat the traffic.”'],
 ['Cassian','“Nyra, look past the bridge.”'],
 ['Elarion','The fracture widens. One city becomes a thousand. Oceans, ice caps, the curve of a whole world. On the radio, the crowd erupts.'],
 ['Nyra','“They’re alive.”'],
 ['Beyond the planet','The stadium falls into shadow. Something vast is moving behind Elarion.']
]);

objectives.push([
 ['Get past vault security','Borrow a uniform at the blue locker on the left or hold Z through the gold vent on the right. Down the centre, use Q to pass unseen, or hold J to fight. Use E at the vault.'],
 ['Open the vault','Go to the circular vault door and press E. Set each pin as the needle enters its gold arc. H makes the needle easier to catch.'],
 ['Steal the Axiom locator','The locator is floating above the pedestal. Take it with E.'],
 ['Escape on the maglev','Press W to start. Riven runs automatically. Use A and D to dodge the portals, Space to jump barriers and Z to duck. Q slips through a hazard.'],
 ['Outrun the collapsing towers','Press W to run. Avoid the glowing spear portals. Jump the gaps with Space and slide beneath the beams with Z. Use Q to phase through danger.'],
 ['Make the call','Walk to the violet transmitter at the end of the roof. Open the private channel with E.']
],[
 ['Trace the attack on Earth','Walk to the amber recorder on the platform. Use Q to read the signal that turned the machines against civilians.'],
 ['Take control of a sentry','Stand at the cyan transfer pad near the edge. Use Q to transfer your mind to the sentry across the chasm.'],
 ['Break through the firewall','Pilot the sentry forward. Hold J to fire. R shields your hull. Destroy both sentries and examine the relay with E.'],
 ['Rebuild the signal path','Press E near the relay. Rotate the tiles to carry the cyan signal from the left edge to the amber port on the right. H suggests a turn.'],
 ['Follow your lost memories','Walk to each fragment of light. Q restores the memory and builds another section of bridge. Look for a silver shard along the way.'],
 ['Defeat the corrupted copies','Hold J or left click to fire and F to strike up close. Q turns the room’s defence array against the copies. Press R before a hit to reflect damage.'],
 ['Silence the original copy','Use Q to interrupt the copy’s shield. Attack its open core with J and dodge the red targeting circles with C. R blocks incoming fire.'],
 ['Open your first command','Approach the golden monolith beyond the arena. Press E to read your original directive.']
]);
openings.push([
 ['Veyra   /   The Meridian vault','Riven counts the gaps in the patrol. Three seconds between sweeps. Two if he stops to breathe.'],
 ['Zevran','“Tell me you know what we’re stealing.”'],
 ['Riven','“One little brass compass. Only this one points to the other Axioms.”'],
 ['Zevran','“And if the guards stop you?”'],
 ['Riven','“I’ll tell them I work here.”']
],[
 ['Act II   /   Earth Defence Network','Atlas replays a street recording. A defence machine raises its weapon. A girl in a yellow raincoat waves at it.'],
 ['Cassian','“I pulled her out of the wreckage. She kept asking why it didn’t recognise her.”'],
 ['Atlas-9','“It recognised her. Someone changed its orders.”'],
 ['Cassian','“Can you find out who?”'],
 ['Atlas-9','“I can follow the command. Stay on the line.”']
]);
endingsText.push([
 ['Service roof   /   Private channel','Riven waits until the others have crossed the bridge. He slips a second transmitter from his sleeve.'],
 ['Unknown woman','“Have they begun collecting the Axioms?”'],
 ['Riven','He glances back at Zevran, who is holding the door for him. “Yes. Exactly as you predicted.”'],
 ['Seraphyne','“Good. Now go. Your friends are waiting.”'],
 ['End of Act I','The violet image goes dark. Riven practises a smile in the blank glass before he turns around.']
],[
 ['Atlas-9   /   Original command file','A single line appears beneath a date that predates human civilisation.'],
 ['Primary directive','RETURN THE TWELVE TO THE CREATOR.'],
 ['Cassian','“Atlas? Who else is on this channel?”'],
 ['Atlas-9','“No one. I disconnected it.”'],
 ['A voice inside his head','“You have taken longer than usual.”']
]);

// Release 4 · The Axioms of Time and Matter
objectives.push([
 ['Escape the thirty-second loop','Stand on the gold plate to the left and press Q. After the rewind, stand on the blue plate on the right. Your echo repeats your walk and holds the first plate. Press E when both plates light up.'],
 ['Reverse the broken bridge','Go to the amber ring at the edge of the chasm. Press Q to rewind the bridge to the day it was built.'],
 ['Cross the collapsing spans','Hold W to cross. R slows both the pendulums and the ageing bridge. Use Q at the middle platform to restore the second span. If a span fades, Q restores it again.'],
 ['Synchronise the cell clocks','Use the console beneath the clocks. Set each hand to twelve by stepping the clocks forwards or backwards. H shows the next move.'],
 ['Find the source of the recording','Follow the path down the cell block. Press E near the blue projector.'],
 ['Recover the Axiom of Time','Approach the suspended crystal and use Q to reverse its containment field.'],
 ['Approach the last cell','A prisoner is moving behind the glass. Inspect the window with E.']
],[
 ['Forge a siege cannon','Run up to the glowing wreckage. Use Q to rebuild it into a siege cannon.'],
 ['Breach the barricade','Face the wall and hold J or left click. The gold plates mark the seams. Q forges a heavy shell.'],
 ['Knock out the assault vehicles','Hold J to fire at the nearest vehicle. Use Q for a heavy shell. Move out of red impact zones with C or use R to shield yourself.'],
 ['Inspect the damaged gun','Walk to the smoking cannon on the road. Use E to compare its shutdown pattern with your original design.'],
 ['Take the launch battery','Walk to the gun above the launch corridor. Press E to take control.'],
 ['Defend the evacuation lanes','Switch lanes with A and D. Hold J to fire at the closest vehicle in that lane. Q hits all three lanes. Stop the vehicles before they reach the transports.'],
 ['Rebuild the launch corridor','Reach the two gold scrap piles on opposite sides of the runway. Use Q at each one to rebuild the launch rails. R shields you from hammer strikes.'],
 ['Launch the last transport','Use the amber console by the shuttle. Press E to give the evacuation order.']
]);
openings.push([
 ['Kryos   /   Cell block zero','A key falls from a hook. It hits the floor. Thirty seconds later it falls again. The first key is gone.'],
 ['Zevran','“You’ve been staring at that door for ten minutes.”'],
 ['Lyra','“You’ve said that twenty times. The door needs two people on this side.”'],
 ['Zevran','“I’m on the other side.”'],
 ['Lyra','“I know. I’ll have to go twice.”']
],[
 ['Solkar   /   Launch district','The first shell cuts through the defence grid. The second lands exactly where the evacuees were standing a minute ago.'],
 ['Launch control','“Kade, the east road is blocked. We have three transports full of people and nowhere to launch them.”'],
 ['Darius','“What’s left of the foundry?”'],
 ['Launch control','“Scrap.”'],
 ['Darius','“Good. I can work with scrap.”']
]);
endingsText.push([
 ['Kryos   /   The last cell','An elderly prisoner steps into the light. There is a small crescent scar across her thumb. Lyra looks down at her own hand.'],
 ['Lyra','“I got this when I was eight. Dad let me fix the kitchen clock.”'],
 ['The prisoner','“He kept the little screw you dropped. In his coat pocket.”'],
 ['Lyra, many years from now','“You must let him collect all five.”'],
 ['Kryos','Lyra reaches for the controls. The glass clears. The cell is empty.']
],[
 ['Solkar   /   Upper atmosphere','The last transport clears the smoke. Below it, Malgrath walks out of the ruined tower with the Axiom of Matter in his hand.'],
 ['Darius','“Control, count them again.”'],
 ['Launch control','“Every seat accounted for, Kade. We got them out.”'],
 ['The Citadel of Zero','Malgrath kneels and offers the crystal. Vaelith barely looks at it. He raises one finger.'],
 ['Beyond the window','A million pieces of wreckage turn in unison. A warship assembles itself around a single burning engine. Its running lights come on.'],
 ['Vaelith','“One recovered. Four are already in motion.”']
]);

// Release 5 · Tharion / The Hollow
objectives.push([
 ['Ask the Keepers for aid','Walk up the central path to the Keeper in white. Press E to speak for your people.'],
 ['Break the guardian’s shield','When the gold ring closes, press R to catch the strike. Press Q to send it back. Do this twice. H gives you a longer parry window.'],
 ['Light the sanctuary gate','Walk to the two bronze mirrors. Tap E to rotate each beam until it touches the crystal over the gate. Lit mirrors lock into place.'],
 ['Defeat the First Spear','Press R on gold to parry, or C on red to evade. Return stored energy with Q. Hold F or J to strike while the armour is open. H extends the timing window.'],
 ['Read the original scriptures','Approach the archive and press E. Put the bronze tablets in order so the stars on each edge match. H points to the next pair.'],
 ['Witness the first Tharion','Walk between the two pools of golden light. Press E in each one to play the next part of the recording.'],
 ['Find the source of the silence','Go forward through the silent court. Meet Zevran at the white line and press E.'],
 ['Unleash the Sun Lance','Approach Vaelith and press Q to commit all of Soren’s stored plasma to one strike.']
],[
 ['Restore emergency power','Follow the amber floor lights to the breaker at the end of the dark ward. Press E.'],
 ['Stabilise the three patients','Move close to each amber bed and hold Q until it turns green. Press R to push the shadow away and shield yourself.'],
 ['Trace the shared dream','Use E at the wall monitor. Rotate the curved links until a single signal connects the two green endpoints.'],
 ['Connect to the ward','Find the neural chair behind the monitor. Press E to follow the shared signal.'],
 ['Cross the fractured boulevard','Move towards the arch. When the violet flash is about to hit, press R to shield yourself or stand inside a green circle.'],
 ['Guide the survivors to safety','Lead the family down the street. Hold Q beside each broken span to grow a living bridge. Press R to repel the shadow. Reach the far arch.'],
 ['Follow the three taps','Follow the glowing footsteps to the child in the yellow coat. Press E to kneel beside her.'],
 ['Answer her signal','She taps three times. Tap Q twice to give the reply you taught her. Then press E to take her hand.']
]);
openings.push([
 ['Tharion   /   The pilgrims’ stair','Soren removes the cloth from his spear. Every soldier on this moon has carried one like it since the day they learned to walk.'],
 ['Zevran','“I thought you said they’d come if you asked.”'],
 ['Soren','“They came when our village burned. I was six. I remember the sound of a thousand spear butts on the road.”'],
 ['Zevran','“And this time?”'],
 ['Soren','“This time I’m asking them to march against their god.”']
],[
 ['Orbital hospital   /   Night shift','The station has missed six check-ins. The docking arm still extends as Mira approaches. A sign asks visitors to keep their voices down.'],
 ['Mira','“No staff. No alarms. Someone’s left a cup of tea by the window.”'],
 ['Atlas-9','“I have a pulse from every bed. The patients are asleep.”'],
 ['Mira','“Then who keeps knocking?”'],
 ['Ward intercom','Three soft taps. A pause. Three more. Mira reaches for the rail and almost taps back.']
]);
endingsText.push([
 ['Tharion   /   The weight of a god','Vaelith catches the spearhead between two fingers. He turns it a little, examining the line where blade meets shaft.'],
 ['Vaelith','“I taught your ancestors how to forge this.”'],
 ['Soren','He lets go. Soren falls to his knees. Below him the roots of the sanctuary tear free of the mountain. The entire temple rises.'],
 ['Zevran','“Soren. He isn’t looking at you.”'],
 ['Vaelith','“How many times must I lose you before you understand?”']
],[
 ['The Hollow   /   The last street','The little girl threads her fingers through Mira’s. Three years ago, Mira signed her daughter’s death certificate.'],
 ['Mira','“I kept hearing you in my sleep.”'],
 ['Her daughter','“I was trying every night. You only answered when I did the taps.”'],
 ['Her daughter','“Mum, there’s somebody here who knows all of you.”'],
 ['The Hollow','Twelve people step into the light. The woman at the front has a silver braid, Mira’s eyes and the same tiny scar on her palm.'],
 ['Mira','“That’s us. All twelve of us. How long have we been here?”']
]);

// Release 6 · The two expeditions meet. The Inheritance Protocol begins.
objectives.push([
 ['Separate the two teams','Run to the blue circle between Cassian and Zevran. Press Q to raise a wall of ice.'],
 ['Defend the landing platform','Use Q to freeze an orange shield. Hold J to shatter a blue shield and burn through the exposed drone. Aim follows the nearest target. R blocks incoming fire.'],
 ['Open the escape route','At each blue edge, press Q to freeze the waterfall into a bridge. Walk across, then hold J near the debris to melt a path for the evacuees.'],
 ['Hold the atmosphere','Keep the white needle in the green band. Hold Q to cool, J to heat. Three transports must clear the sky. H reduces the wind.'],
 ['Find the open channel','Reach Riven beside the purple receiver and press E to open his transmission.'],
 ['Shelter the last families','Move into the three marked circles. Press Q to raise an ice shelter at each one. Use R to screen yourself from the orbital strikes.'],
 ['Board the last skiff','Approach the amber ramp and press E. Kaia can still feel one more person on the landing deck.'],
 ['Fly through the collapse','Steer with A and D, climb with W and dive with S. Follow the blue rings and avoid the rocks. R shields the skiff. H slows the flight.']
],[
 ['Identify the reactor','Run up to the damaged war beast. Press E at its glowing chest to compare the reactor with the one you built on Solkar.'],
 ['Clear the landing zone','Hold J to fire at the nearest attacker. Q forges a heavy round. R blocks damage. Dodge red charge lanes with C or step sideways.'],
 ['Secure a path back','Step on each blue launch pad and press Space to leap to the moving fragment. Use E to secure a return cable at each landing.'],
 ['Protect the return cable','Hold J to fight the rear guard. Q fires a heavy shell. Use R when a beast charges. Keep the landing clear for your team.'],
 ['Break the chest plate','Wait for Malgrath to lift his hammer. Move out of the red zone or use R. Hold J or fire Q when the chest plate glows gold.'],
 ['Shatter the first shoulder plate','Move to the blue pad on the left. Use Space to ride the gravity surge. Fire with J or Q from the high fragment while you can see the gold plate.'],
 ['Shatter the last shoulder plate','Follow the marker to the blue pad on the right. Use Space to leap. Fire J or Q from above. R protects against hammer waves.'],
 ['Reach Malgrath on foot','Your armour is gone. Run towards the exposed reactor. Jump over the red waves with Space, or dodge through them with C. Press E at his chest.'],
 ['Override the safety system','Press Space or tap Lock when the moving white needle is in the gold arc. Close all three contacts by hand. H slows the needle.']
]);
openings.push([
 ['Aetheris   /   The east landing','Two ships touch down on the same strip of marble. Kaia knows the first by the dent in its prow. She has never seen the other.'],
 ['Cassian','“Every time one of those crystals moves, a world goes missing. Put them on the ground.”'],
 ['Zevran','“You crossed half the galaxy to take them. At least have the decency to say so.”'],
 ['Kaia','“Both of you, stop. Look at the waterfalls.”'],
 ['Aetheris','The water is rising. Cassian reaches for his gauntlet. Zevran draws both blades.']
],[
 ['Fragments of Aetheris   /   The wreck field','There is no horizon left. Darius watches an old bell tower tumble past the window, its bell swinging in perfect silence.'],
 ['Launch control','“We can see your beacon, Kade. We can’t see a way to get you back.”'],
 ['Darius','“I’ll lay a cable. Pull it tight when you feel two tugs.”'],
 ['Kaia','“Darius. That thing moving in the wreckage. Is that him?”'],
 ['Darius','“It’s one of his beasts. And I know what’s keeping it alive.”']
]);
endingsText.push([
 ['Aetheris   /   The last sky','The ocean flashes to steam. Two islands collide where a school stood that morning. Through the canopy Zevran watches his home fold in on itself.'],
 ['Atlas-9','“The missing people are in the Hollow. I have most of their signals.”'],
 ['Kaia','For the first time in her life, she opens her palm and feels no wind.'],
 ['The survivors','Vaelith steps down among them. He takes off his helmet. Zevran remembers a pair of hands fastening a little silver buckle under his chin.'],
 ['Zevran','“I remember you.”'],
 ['Vaelith','“Come home, my son.”']
],[
 ['The battlefield','Malgrath falls. For a few seconds every voice on the channel is cheering. Darius feels two sharp tugs on the cable.'],
 ['Darius','“Pull me in.”'],
 ['Kaia','“Wait. Look at his armour.”'],
 ['The Inheritance Protocol','The body dissolves into three streams of crimson light. One finds Vaelith. The others cross the dark to Seraphyne and Varkon.'],
 ['Atlas-9','“All three signatures just grew stronger. His power went to them.”'],
 ['Vaelith   /   Projection','“You have accomplished in eleven minutes what I intended to do tomorrow. Thank you.”']
]);

// Release 7 • Elara and Zevran
objectives.push([
 ['Reconstruct the delivery','Move to the book on the desk. Press Q to bring up the trace of the person who left it.'],
 ['Examine the three traces','Walk to each amber circle and press E. The desk, post tube and lamp preserve different parts of the delivery.'],
 ['Identify the sender','Press E at the central desk. Choose two exhibits that establish who sent the notebook and when it travelled. H shows a deduction.'],
 ['Cross the signal gantry','Follow the walkway to the receiver at the far end. Q freezes the sweeping beams for a few seconds. Use R to shield yourself, or run through after they pass.'],
 ['Trace the victories','Use E at the receiver. Place the three signals in order of transmission, earliest first. Their paths meet at an abandoned observatory.'],
 ['Invite the Architect','Reach the receiver beside the brass telescope and press E to open a private channel.'],
 ['Test his prediction','Use E at the orrery. Align all three stars with the gold meridian above the dial. Turn the rings by clicking their controls or pressing 1, 2 and 3.'],
 ['Change one thing','Vaelith expects a shot. Approach the table. Look for something you can do with the pistol other than firing it.'],
 ['Read the creation record','Approach the Engine projection. Hold Q until the clock reaches the first moment of this universe.']
],[
 ['Wake the first gate','Approach the engraved threshold and press E. Architect stone responds to Zevran’s touch.'],
 ['Follow the floating road','Reach the violet pads. Press Q to leap across each gap. While airborne, steer towards the glowing shard with A or D for a perfect landing.'],
 ['Fight the gate wardens','Q folds the distance to a warden and breaks its shield. Hold J or F for twin blade strikes at close range. R blocks a blow and C dodges.'],
 ['Run the broken walls','On each violet mark press Space to start a wall run. When the gold hook glows, press Q to pull yourself across. H extends the window.'],
 ['Restore the sanctuary','Use E on the console. Reverse the gravity of the suspended stones until all five are raised. Each switch also flips the neighbouring stones.'],
 ['Defeat the last sentinel','Q opens the shell. Move close and hold J or F to strike. R blocks the slam. When gravity reverses, use Q again while airborne to dive through the guard.'],
 ['Remember the first world','Press E at each of the three memory pools. Watch how the first Zevran reached the Engine.'],
 ['Answer your father','Go to Vaelith at the far side of the sanctuary. Press E to hear his offer, then Q to close the vision of Aetheris.'],
 ['Enter the chamber of voices','Approach the central recording. Press E to hear a previous answer. Keep walking to the final gold mark and press E to open the entire archive.']
]);
openings.push([
 ['Veyra   /   Six minutes to the meeting','Elara finds a page in her own handwriting. Rain has blurred the last line. The ink is still wet.'],
 ['Elara','“I’ve been holding this book for an hour. When did I write that?”'],
 ['Cassian','“What does it say?”'],
 ['Elara','“Bring the pistol. Leave it loaded.”'],
 ['Veyra   /   Evidence room','She locks the door and asks the room to show her the last person who stood at her desk.']
],[
 ['The Architect ruins   /   Beyond the last chart','Zevran follows a man he remembers as his father across the remains of a civilisation he has never seen.'],
 ['Kaia','“If you lose the signal, give me two flashes with the blades. I’ll find you.”'],
 ['Zevran','“If I do it three times, bring something to eat.”'],
 ['Kaia','“Zev. You don’t have to go in alone.”'],
 ['Zevran','“He used to carry me through this gate. I want to find out why I remember that.”']
]);
endingsText.push([
 ['Continuum Engine   /   Creation record','Elara checks the clock against a pulsar. Then a second. Both give the same answer.'],
 ['Elara','“The first light in this universe switched on twenty-three years ago.”'],
 ['Cassian','“You’re twenty-nine.”'],
 ['Elara','“I remember my sixth birthday. My father made me a paper telescope. I still have it.”'],
 ['The record','Billions of years of geology, starlight and remembered lives were present on the first day. The telescope was already creased.'],
 ['Elara','“I need to know what happened to the woman who sent me this book.”']
],[
 ['The recordings','One Zevran is old enough to have silver in his beard. Another wears the uniform of a city that never existed here.'],
 ['Zevran   /   Recording 01','“I want them back. I won’t let you choose their lives for them.”'],
 ['Zevran   /   Recording 11,999','“I want them back. I won’t let you choose their lives for them.”'],
 ['The sanctuary','Thousands of voices finish the same sentence. His father can recite every pause.'],
 ['Kaia','“Zev? I saw two flashes.”'],
 ['Zevran','“I know. Come and get me.”']
]);

// The cost of winning • Eidolon and the garrison
faces.push('eidolon.webp','garrison.webp');
ids.push(6,7);
objectives.push([
 ['Slip through the memory watch','Walk up to the first red sweep. Tap Q to vanish, then run straight ahead through both curtains. E opens the gate.'],
 ['Pick the sanctuary lock','Walk to the lock and press E. Set each brass pin on the green line. H shows the next move.'],
 ['Leave the fortune behind','Engraving on the vault • Leave exactly six coins. Use E at the left and right plinths to return two and four. Then open the door.'],
 ['Find the one who won’t bow','Walk among the guests and use Q. The crowd bows when the veil falls. Look for a gold halo, then speak to its owner with E.'],
 ['Take your place at the table','Walk up to the empty chair and press E. Look for the people who used to sit beside you.'],
 ['Find the real Seraphyne','Q reveals her shadow. Move left or right into the gold lane and fire with J. C dodges a blade. H lengthens the veil.'],
 ['Break the mirror guard','She changes places after every hit. Use Q and shoot from her gold lane. Avoid glowing pink lanes or dodge with C. H slows the blades.'],
 ['Break the last lock','At the table, press E. Unpick the illusion from right to left. Each pin also lifts its neighbour on the left.'],
 ['Follow the voice','Walk through the last images of your crew. At the far end, press E to answer the stranger.']
],[
 ['Match the three formations','Move onto each blue circle in turn. Watch the soldiers to either side. They take every step you do.'],
 ['Lift a soldier’s visor','Move to the soldier facing you and press E to remove his helmet.'],
 ['Seal the cuts in the causeway','Jump over the low red beams with Space. Move to the left breach, then the right. Press Q near each to seal it with plasma.'],
 ['Turn the battery on itself','Wait for the gold ring. Tap R to catch the shot, then Q to throw it back. Repeat twice. H gives you more time.'],
 ['Walk through Varkon’s victory','Approach the command dais. Use E to play back the last transmission from his world.'],
 ['Duel the Eternal Hunter','When the ring turns gold press R, then Q to return plasma. On red press C, then F to lunge. H widens both windows.'],
 ['Defeat his adaptive armour','R on gold, C on red. Alternate Q and F after a successful defence. The same move twice feeds his armour. H enables longer openings.'],
 ['Stay your spear','Press F to close the distance. Hold the spear back with R when the memory of Solkar returns. There is no time limit.'],
 ['Open the observation shutters','Follow the centre strip to the observation rail and press E to release the shutters.']
]);
openings.push([
 ['Eidolon   /   The memory sanctuary','Riven gets there first. Three doors stand in the water. Behind the last one, someone is setting a table.'],
 ['Cassian','“I’ve got your signal. Give me five minutes.”'],
 ['Riven','“If I ask you to leave me here, come and get me anyway.”'],
 ['Cassian','“All right.”'],
 ['Riven','“You’re supposed to ask why.”'],
 ['Cassian','“I can ask you on the way home.”']
],[
 ['Between dimensions   /   Military station','A distress call leads Soren to a garrison outside the mapped universe. The signal carries his personal seal.'],
 ['Soren','“The first lesson on Tharion is how to stand still. My brother lasted half a minute.”'],
 ['Zevran','“And you?”'],
 ['Soren','“Until the bell. I was unbearable.”'],
 ['The muster deck','A single bell sounds. The entire company turns to face him.']
]);
endingsText.push([
 ['The sanctuary   /   Four Axioms','Seraphyne leaves with Memory. Vaelith now holds four of the five. On the floor, Riven finds a scrap of paper covered in names.'],
 ['Cassian','“I told you I’d come.”'],
 ['Riven','“Hands where I can see them.”'],
 ['Cassian','“Easy. Look at me.”'],
 ['The doorway','Cassian opens his hand. Riven raises the gun with both of his. The first name on the paper means nothing to him.'],
 ['Riven','“Who are you?”']
],[
 ['Observation deck','Soren stands at the glass. The stars on either side of the wound are sliding apart.'],
 ['Zevran','“How far does it go?”'],
 ['Soren','“I can see Tharion through it.”'],
 ['Zevran','“That’s twelve thousand light years from you.”'],
 ['Soren','“I can see the bells.”'],
 ['Elara   /   All channels','“The Great Collapse has already begun.”']
]);

// The fall of the heroes • The last possibility
faces.push('zerohour.webp','bottle.webp');
ids.push(0,5);
objectives.push([
 ['Lift the wreckage','Look for the amber rings in front of the two carriages. Press Q by each one to lift it with the gauntlet.'],
 ['Cover the evacuation','Hold R and walk forward with W to escort the family down the avenue. Return to the group if you get separated.'],
 ['Hold the harbour','Hold J to fire at the nearest drone. Q pulls attackers into punching range. F strikes. Press R to reflect incoming fire. H strengthens the shield.'],
 ['Protect the launchers','Use A and D to aim at the highlighted air lane. Hold J to shoot down six incoming ships. H slows the approach.'],
 ['Rally Earth’s defenders','Follow the centre stripe. Use E at the launch console to give the order.'],
 ['Charge the kinetic gauntlets','Walk into each of the three blue impact rings and hold R to absorb the suspended blast. When all three are charged, get close to Vaelith and press Q.'],
 ['Shield the coordinates','Move to the uplink. Hold R inside the circle to resist Vaelith while Atlas tries to erase the coordinates.'],
 ['Bring the injured to Nyra','Find three downed teammates. Press E beside each to send them up on Nyra’s tether.'],
 ['Reach the Phoenix','Follow the road. Use Q at each blockade and avoid the red impact circles. R deflects blasts while you run. H lengthens the shield.'],
 ['Look back at Earth','Walk to the rear observation port and use E. Listen for the signal from the damaged receiver.']
],[
 ['Reopen the experiment','Approach the broken clock and press E. Rotate the conduits until the blue pulse reaches the far side. H identifies a useful turn.'],
 ['Rewind the crossing','Walk up to each break in the bridge and hold Q to pull the pieces back into place. Wait for a solid surface before moving on.'],
 ['Outrun the pendulums','Press R to slow the swings. H extends slow time to 8 seconds. Move past each crystal as it swings clear. Cross the blue line and press E to enter.'],
 ['Synchronise the three clocks','Wait for the highlighted hand to reach the gold mark at the top. Press Q to lock that clock. R slows time and H widens the target.'],
 ['Bridge the two realities','Press Q on each white island to switch realities. Cross on the left, then in the centre, then on the right.'],
 ['Find the source of the signal','Meet Cassian on the left side of the settlement. Press E to connect the receiver on his wrist.'],
 ['Return the knock','Near the glass, use Q to tap three times. Wait for two taps in reply. Press E to bring down the barrier.'],
 ['Tune in to Elarion','Press E at Nyra’s radio. Adjust the three signal bands to match the gold waveform. Use H for the next change.'],
 ['Ask the woman from Kryos','Follow the path to your older self. Press E to see how the five Axioms are connected. Rotate the conduits and connect the line.'],
 ['Anchor the crowd','Reach the three groups and hold Q in each circle. Then approach the clock at the far end and press E.']
]);
openings.push([
 ['Earth   /   Harbour district','The same voice comes over every emergency frequency. It asks for the coordinates of the last Axiom.'],
 ['Vaelith','“You have a minute to decide who will answer.”'],
 ['Cassian','“Atlas. How long would it take to move everyone off this block?”'],
 ['Atlas-9','“Forty-seven seconds. Provided someone moves that train.”'],
 ['Cassian   /   Planetary defence','“This is Vale. I’m taking command. All twelve of us are on the ground. Give me the harbour.”']
],[
 ['The Phoenix   /   Emergency lighting','Lyra takes a little brass screw from her coat. The last time she used it, she was trying to bring her father home.'],
 ['Cassian','“What happened the first time you turned it?”'],
 ['Lyra','“I heard Dad in the kitchen. Then I heard a whole city.”'],
 ['Cassian','“Can you get us there?”'],
 ['Lyra','“For a little while. And Cass? If you see her, say the important thing first.”']
]);
endingsText.push([
 ['The Phoenix   /   Aft observation port','The last blue point goes out. Nyra leaves the ship facing the place where Earth ought to be.'],
 ['Atlas-9','“I have the coordinates of every lifeboat. I don’t know where to send them.”'],
 ['Cassian','“Keep calling them. Someone should answer.”'],
 ['The receiver','A thin voice breaks through. For the first time in six years, Cassian hears his sister breathe between words.'],
 ['His sister','“Cassian. You have thirty-six hours before The Hollow fails.”']
],[
 ['The Hollow   /   The last possibility','A man in the crowd folds a paper boat for his grandson. The boy reaches for it. The boat falls to the ground.'],
 ['Lyra','“I had him. I held that second still.”'],
 ['The older Lyra','“You did. It was the second after it that we lost.”'],
 ['Lyra   /   Open channel','“Orion, find the original plans. There has to be another way to run the Engine.”'],
 ['Time remaining','35:59:59']
]);

// Act IV • The last possibility
faces.push('orinth.webp','phoenix.webp');
ids.push(11,3);
objectives.push([
 ['Find the expedition camp','Follow the brass inlay to the tent. Use E at the lantern to play the last field recording.'],
 ['Answer the dinner call','Use Q to hear the pillars. Repeat the three pulses with E at the matching pillars. Count the gold bars on each one. The order is two, one, three.'],
 ['Walk on the ceiling','Hold W to move along the gallery. In a gold band press Q to fall to the other surface. The bright seams show where the next section starts.'],
 ['Open the survey seal','Press E at the bronze sundial. Set the three dials to match the clues from the tent. H gives you the next number.'],
 ['Cross the excavation','Walk through the moving walls of light when their gap lines up with you. R interrupts the beams for a few seconds. H extends the interruption.'],
 ['Read the last three cycles','Use E to read the three projections in order. Each comes from a different reconstruction of the same world.'],
 ['Reconnect twelve minds','Approach the great wheel and press E. Each switch inverts three neighbouring groups. Light all twelve sockets. H suggests the next move.'],
 ['Climb the inverted vault','Hold W. Use Q to cross the gold seams. R shuts down the red barriers. Reach the socket on the far side and press E.'],
 ['Resonate with the vault','Follow the marker to each of three stone wells and hold Q inside the ring until it lights. The vault opens when all three are singing.'],
 ['Recover Probability','Walk to the floating gold Axiom and press E to take it.']
],[
 ['Assemble the fleet','Walk to the chart table and press E. Assign one squadron to each role using the captains’ reports. H gives a placement.'],
 ['Chart the wormholes','Steer with WASD or the stick. Fly through five rings. Hold Q for stellar navigation to guide you into the current ring. Missed gates come around again.'],
 ['Defend the transports','Hold J to fire at the nearest marked fighter. Match its position with WASD or hold Q to track it. R covers you and the transports when the sights turn red.'],
 ['Break the blockade','Line up on each gold target with WASD or hold Q. Use E to send the bombers against its shield. Hold J to destroy the exposed core. R deflects return fire.'],
 ['Find the lost courier','Hold Q to follow the distress signal or fly to the blue beacon. Use E in range to tow the courier into formation.'],
 ['Run the fortress guns','Steer through five safe openings in the barrage. Hold Q to read the route and R to brace for impact.'],
 ['Skim the blue giant','Keep the Phoenix inside the moving blue circle to charge its gravity wake. WASD steers. Hold Q to follow the current. R protects you from the fortress.'],
 ['Slingshot around the red giant','Follow the gold current until both stars pull on the fortress. Hold Q to track it. Use R against cannon fire. When the wake is full, press E to release it.'],
 ['Lead the fleet to the Citadel','Fly through three approach rings. Hold Q to line up. When the fleet is in position press E to open the channel.']
]);
openings.push([
 ['Orinth   /   Under the broken crust','The beam of a little carbide lamp sweeps the rock. Every eleven seconds it comes round again.'],
 ['Orion West','“Zev, I know that lamp. He used to hang it outside my room when the lights went out.”'],
 ['Zevran','“It’s been twenty years. Who’s turning the handle?”'],
 ['Orion','“Hang on. Listen to the pause.”'],
 ['The expedition frequency','Three short whistles, a cough, then a man laughing at his own mistake. Orion laughs with him.']
],[
 ['The Phoenix   /   Open channel','Nyra counts the ships that answer her call. Twenty-seven. A day ago there were nine hundred.'],
 ['A civilian pilot','“We can give you engines, Commander. Our guns are on a freight train somewhere on Earth.”'],
 ['Nyra Solen','“Did you ever fly night freight over Elarion?”'],
 ['The pilot','“West stand approach. Watch for the floodlights.”'],
 ['Nyra','“Then you know the way. Take the children down the middle. I’ll move the lights.”']
]);
endingsText.push([
 ['Orinth   /   The empty cradle','The last gold reflection slides off Orion’s hand. In the sudden quiet, the brass whistle taps against his chest.'],
 ['Cassian','“Orion. Did he get it?”'],
 ['Orion','“Yes. But I’ve got the plans, Cass. Remember those empty seats under the ocean?”'],
 ['Cassian','“How many of us do you need?”'],
 ['Orion','“All twelve. And we have to let him turn it on.”']
],[
 ['The Citadel of Zero','Five colours meet at the centre of the machine. Across a thousand skies, the last second of the day refuses to end.'],
 ['Vaelith','“For the first time since existence began, tomorrow is safe.”'],
 ['The passage','His fingers close. Twenty-seven ships vanish. The light of their engines travels on without them.'],
 ['Somewhere on Earth','Mira wakes to the smell of burning toast. Her daughter stands on a chair by the stove, wearing two different socks.'],
 ['Her daughter','“Mum, why are you crying?”']
]);

// Act IV • The promise breaks
faces.push('mend.webp','mutiny.webp');
ids.push(8,9);
objectives.push([
 ['Answer the knock','Walk to the little girl at the kitchen table. Tap Q three separate times, then wait for two taps in reply. Press E to hold her hand.'],
 ['Find the repeating moment','Use Q to send a pulse through the room. Look for the object with a second, violet outline. Use E beside it to find out what is repeating. H keeps the outline visible.'],
 ['Wake the two pilots','Reach each pilot and hold Q to grow a living shield until they wake. A shield also stops the falling glass. Follow the gold marker.'],
 ['Cross the sleeping city','Hold Q to see the solid paths. Change lanes on the wide platforms. The safe crossings go left, right, then centre. Press E at the last door.'],
 ['Help Riven remember','Approach Riven and press E. Match each familiar voice to the gesture that went with it. Each detail you need is in the recording. H reveals the next one.'],
 ['Free the sleepers','Seraphyne has tied three people to her blades. Stand beside each sleeper and hold Q until the thread breaks. Your living shield can absorb the blades.'],
 ['Turn back the mirror blades','Stay near the centre. Watch the travelling blade. Tap R when the ring flashes green to reflect it. Hold Q to protect yourself between attempts. H widens the timing window.'],
 ['Read the bargain','Inspect the memory glass with E. Look for the choice the original child makes and compare it with the copy. H points to the decisive evidence.'],
 ['Keep Seraphyne alive','Hold Q and walk with Seraphyne towards the gold circle. Stay close to protect her while she cuts her link. If you move too far ahead, return to her.'],
 ['Take the Citadel map','Meet Seraphyne on the terrace. Press E beside her to take the map and hear who occupied the last seat.']
],[
 ['Enter the Citadel network','Walk to the blue uplink and press Q to send your mind into the Citadel. A memory shard is on the right of the causeway.'],
 ['Ride the sentry network','Use A and D or the on-screen Left and Right buttons to select the green drone. Press Q to transfer. Hold R to blind a red scanner. Each row is a new connection.'],
 ['Separate the defence lines','Go to the switchboard and press E. Trace the numbered feeds to the red guns. Disconnect only those feeds. The teal escape routes must stay lit.'],
 ['Fight the override','Your arms are targeting your friends. Hold R to resist the directive until the team can get clear. If the command wins, try again from this checkpoint.'],
 ['Protect the memories','Move between the three memory cores. Hold J to fire at the nearest red intruder. Hold R to shield the nearby core. Keep at least one memory alive through three waves. H strengthens your fire.'],
 ['Purge the commands','Use E at the memory console. Delete the three orders. Keep the entries that describe something Atlas remembers. H highlights a safe change.'],
 ['Make your own choice','Approach Riven. Hold Q to rebuild your connection, then press E to take his hand.'],
 ['Break the hunter’s armour','Alternate J for pulse fire, Q for a drone strike and F for a lunge. Varkon adapts to the last two successful attacks. Wait for the weapon to recharge. C dodges incoming attacks. H shows a usable move.'],
 ['Trap Varkon in a loop','Stand in the marked circle until Varkon locks onto it. When the circle turns red, move away or press C. His spear powers the anchor. Repeat at all three anchors.'],
 ['Cut the Inheritance link','Stand by the trapped hunter and hold Q to cut the transfer. Then reach the prediction console and press E.']
]);
openings.push([
 ['Earth   /   A kitchen at sunrise','There is a little crescent of butter on the end of her daughter’s nose. Mira reaches across the table to wipe it off.'],
 ['Her daughter','“You did that already, Mum.”'],
 ['Mira','“Did I?”'],
 ['Her daughter','“Eight times. The toast burns. You wipe my nose. Then you start crying.”'],
 ['Behind the kitchen wall','A voice crackles through the plaster. “Phoenix to all wings. Please, somebody answer.”']
],[
 ['Citadel of Zero   /   Service entrance','The lock opens before Atlas touches it. In the corridor beyond, a row of guns follows his friends.'],
 ['Riven','“How long have you known the way in?”'],
 ['Atlas-9','“Since before I met you. There is a command in me. I do not know what happens when it runs.”'],
 ['Riven','“Leave the channel open this time.”'],
 ['Atlas-9','“You read my private log?”'],
 ['Riven','“I’m a thief, Atlas. You put a lock on it.”']
]);
endingsText.push([
 ['The last dream','Seraphyne gives Mira a map. Without the threads holding it up, her silver hair falls over her eyes.'],
 ['Seraphyne','“There were originally thirteen people capable of controlling the Engine together.”'],
 ['Mira','“Orion counted twelve seats. Who held the last one?”'],
 ['Seraphyne','“Vaelith himself.”'],
 ['On the Phoenix','Twenty-seven ships answer Nyra at once. Mira waits for the noise to die down. Then, very softly, someone taps twice.']
],[
 ['The prediction system','Atlas runs the calculation again. This time he includes every ship, every remaining second and the exact weight of the tiny bell on Soren’s spear.'],
 ['Probability of success','0.000000%'],
 ['Uncalculated variables','12'],
 ['Riven','“You missed something.”'],
 ['Atlas-9','“I know. I left us out.”']
]);

// Release 12 • the concluding two chapters
faces.push('seed.webp','zero.webp');ids.push(10,3);
const lastAct=[
 // Hero, encounter, objective, hint, opening transmission.
 [3,'flight','Break the orbital shield','Steer with WASD through the gold sights. Hold J to fire. Q steadies your aim.','Nyra  /  All wings, follow the white trail. That’s Earth on our left.'],
 [4,'forge','Dismantle the planetary guns','Approach each turret. Hold Q to turn falling metal into a shell, then fire with J. C dodges a red impact.','Darius  /  Guns built to kill cities. Let’s put the metal to better use.'],
 [7,'parry','Turn the guardians’ spears','Wait for a green ring. Tap R to catch each spear, then Q to send it back.','Soren  /  Brothers. Look past the armour. Those are our faces.'],
 [0,'gravity','Matter  /  Pull down the walls','Approach each barrier. Hold Q to lift it and release Q to hurl it at Vaelith. C dodges.','Vaelith  /  I have all five Axioms. What could you possibly bring me?'],
 [2,'rift','Space  /  Follow the fracture','Move into the gold circle on each island. Tap Q to fold space, then F beside Vaelith.','Zevran  /  His doors open both ways. Orion, mark the seams.'],
 [10,'lock','Time and memory  /  Break the replay','Stand in each memory. Press R to pin it with your field kit. Press J before the hand completes a turn.','Kaia  /  He’s putting me back on my dying world. I remember what I did there.'],
 [0,'duel','Probability  /  Draw first blood','Alternate a J strike, a Q gravity burst and an F uppercut. Vary the last two moves. C steps out of a red circle.','Vaelith  /  I remember every move you have ever made.'],
 [0,'reflect','I  /  Turn the barrage','Move onto each pad. Catch the incoming round with R on green. Send it through Darius’s cannon with Q.','Darius  /  Give me a shell in midair and I’ll give you a way out.'],
 [1,'logic','II  /  Find the invariant','Use E at the console. Count connections on both sides of the change. Atlas can eliminate a false match with H.','Atlas-9  /  My rules keep changing. Find something that survives the change.'],
 [2,'ruin','III  /  Cross the first temple','Hold R to hear Orion’s resonance. Enter the matching gold seal, then Q to cross. F secures the last arch.','Orion  /  My grandfather drew this place. The floor was in better shape.'],
 [3,'star','IV  /  Fly without instruments','Use WASD to line up with the rings in the star. Q lets Kaia guide your flight with a cable.','Kaia  /  The instruments are ash. I can still see out the window. A little left.'],
 [5,'minute','V  /  Escape the minute','Reach the three clocks before sixty seconds pass. Q winds each back. R lets Soren pin your progress against a reset.','Soren  /  You said that before. Sixty seconds ago, exactly.'],
 [8,'truth','VI  /  Find the living memories','Follow the two voices. Press E to compare the echoes with what really happened.','Riven  /  The copies know our names. Make them tell us something that hurts.'],
 [0,'earth','Earth  /  Hold up the skyline','Run to each collapsed building. Lift the beam with Q and release it towards the attackers. Darius covers you.','Darius  /  That’s your old street, Cassian. Get under the beams!'],
 [2,'isles','Aetheris  /  Pursue Vaelith','Use Q on the gold rings to chase Vaelith through the falling islands. F reaches for the last ledge.','Zevran  /  He’s bringing the star down with us.'],
 [5,'kryos','Kryos  /  Turn back the prison','Reach each time cell. Wait for the green ring, press R to stop the pulse and Q to reverse it.','Lyra  /  That click. Dad filed a tooth off the kitchen clock. That’s the real second.'],
 [3,'sea','Nerath  /  Restart the tides','Line up with each submerged mechanism using WASD. Hold E so Orion can wake it. Q steadies your ship.','Orion  /  Four machines below the still water. Take me past each one.'],
 [8,'eidolon','Eidolon  /  Bring them through','Stand beside the lost. Hold Q to shield each one while Riven cuts the threads.','Mira  /  I know I couldn’t save you then. Let me stay this time.'],
 [7,'creation','Creation  /  Expose the five Axioms','Follow the changing hero and key prompts. Use your ability on green. Press H for longer openings.',''],
 [1,'choice','Inspect the two futures','Use E to read both outcomes. Step away from the two terminals and look behind the throne for the scratched seat.','Vaelith  /  Now you understand.'],
 [11,'chairs','Restore the missing design','E opens the old inscription. Match each operation to the person who can perform it.','Elara  /  This wasn’t a throne room. It was a council chamber.'],
 [2,'chair','Offer him the thirteenth seat','Walk to your father and press E.','Cassian  /  Twelve of us. Thirteen seats.'],
 [6,'restore','Restoration  /  Open the vault','Reach each gold station. Follow its prompt to pass control to the next operator.','Riven  /  I stole eleven keys before breakfast once. One more.'],
 [4,'restore','Restoration  /  Distribute power','Work through the three stations. Keep each operator in the circle while using their ability.','Darius  /  Twelve lines. Cut one and the others take the load.'],
 [8,'restore','Restoration  /  Bring them home','Use each station to preserve bodies, memories and the route home.','Mira  /  I can hear my little girl. She’s still knocking.'],
 [10,'restore','Restoration  /  End the cycle','Activate the seed, the surge and the restoration protocol in sequence. Wait for the last operator.','Kaia  /  A seed doesn’t need me to be fire. It just needs a place to grow.'],
 [0,'rain','Earth  /  Answer the receiver','Listen for the rain. Reach the receiver by the railing and press E.',''],
 [0,'camp','Aetheris  /  One last evening','Join the others at the fire. Press E beside Elara to look at her notebook.','Orion  /  It’s a little brown on the outside. And most of the inside.']
];
const lastPrep=[
 ['Freeze the broken causeway','Hold Q at the glowing lip to freeze a bridge. Cross it to energise the first four conduits.'],
 ['Thaw the buried lines','Follow the amber marker. Hold R beside each frozen conduit to melt its casing.'],
 ['Balance the remaining four','Hold Q at blue sockets and R at amber ones. The marker points to the next socket.'],
 ['Trace the source','Follow the signal to the seed. E reveals what is buried under Kaia’s home.'],
 ['Give the seed your fire','Stand before the seed. Hold Q to return the cold, then R to return the flame. This is permanent.'],
 ['A moment with the crew','Talk to anyone with E. All eleven are here. When you’re ready, use E at the gold door.'],
 ['Prepare the expedition','Approach the workbench. E opens the loadout. Choose where to spend your two cells and set a combat tactic.'],
 ['Test the field kit','Use R at each projection to lock it in time, then J to shatter it. Your equipment replaces your powers.'],
 ['Connect the outer seals','Use E at the two outer seals, then step up to the central door.'],
 ['Meet the Last Architect','Walk through the hall and press E to face Vaelith.']
];
objectives.push(lastPrep,lastAct.map(r=>r.slice(2,4)));
openings.push([
 ['Heart of the Citadel','Kaia lays her palms on the first of twelve cold conduits. A spark leaps from the metal into her hand.'],
 ['Atlas-9','“That pulse travelled nine thousand light-years to reach us.”'],
 ['Kaia','“I know where it started. We used to put our ears to the ground and listen.”'],
 ['Darius','“You never told us you could hear your planet.”'],
 ['Kaia','“I thought everybody could.”']
],[
 ['Citadel of Zero','An office tower drifts past Nyra’s cockpit. On the twenty-third floor a man in a blue shirt is watering a plant.'],
 ['Nyra','“That building was gone before I was born.”'],
 ['Atlas-9','“Twelve thousand histories are trying to occupy the same second.”'],
 ['Fleet channel','A hundred voices. Then a thousand. Every ship that made it through the dream has come back.'],
 ['Nyra','“All right. Let’s give that man a tomorrow.”']
]);
endingsText.push([
 ['The Engine','The horizon turns on its side. Kaia grabs the railing. Her bare palm comes away bleeding. For once the wound stays.'],
 ['Riven','“You all right?”'],['Kaia','“Ask me again tomorrow.”']
],[
 ['A tomorrow unwritten','The people preserved in the Hollow came home with their memories intact. Those lost before the refuge opened were still gone. The living could finally mourn them.'],
 ['Elarion','Nyra watches her planet settle back into orbit. A voice from the stands complains that she missed the first half.'],
 ['Nerath','The seas move again. On Kaia’s world, the first weather report in forty years promises rain.'],
 ['The survivors','Seraphyne helps her victims recover their memories. Released from the loop, Varkon surrenders. Malgrath stays buried beneath the ruins.'],
 ['Vaelith','Mortal at last, he submits to the judgement of the worlds he harmed.']
]);
