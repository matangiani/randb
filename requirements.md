Header Text: Government of Andhra Pradesh
Subtitle: Revenue department
Main Logo: logo.jpg

Bg color: #fff
Primary Color: #0c2461

for authentication, we need strictly only 2 users,
1 admin user and 1 normal user,
env hardcoded type-able passwords and usernames

3 pages, home page should have 
for normal user: two buttons to 2 of those pages
for admin user: 3 buttons for all three pages

New Entry:
Name : 
Designation : 
Date of Birth :
Date of joining  : 
Location : 
Blood Group: 
Photo Upload : <auto compress to acceptable size>

when saved, we create a unique 5 length id.

Saved Entries:

show a paginated table with 10 enties
showing only id and name of the person, sorted created on desc.
onclick redirect to a display page for that person(unique url based on the id) with all the above details populated.
and edit button redirecting to an edit page that lets them edit all the above fields.

also a search bar to find a person using their id or name.

Admin:
the admin user will only be able to access /admin page.
the admin page should have only one control that toggles normal user access. 

use nextjs for this, for database use sqlite or any simple store service vercel is providing or worst case a simple json.
i dont know what to do about the photos. take a call.


